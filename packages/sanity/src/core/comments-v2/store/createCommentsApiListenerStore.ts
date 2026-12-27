import {
  type CollaborationCommentDocument,
  type ListenEvent,
  type MutationEvent,
  type ReconnectEvent,
  type SanityClient,
  type WelcomeEvent,
} from '@sanity/client'
import {
  catchError,
  concat,
  defer,
  mergeMap,
  type MonoTypeOperatorFunction,
  type Observable,
  of,
  race,
  Subject,
  throwError,
  timer,
} from 'rxjs'
import {filter, take, tap} from 'rxjs/operators'

import {LISTENER_RESET_DELAY} from '../../preview/constants'
import {shareReplayLatest} from '../../preview/utils/shareReplayLatest'
import {pauseWhileDocumentHidden} from '../../store/listenerGate/listenerGate'
import {isRecord} from '../../util/isRecord'

/**
 * The Comments API keeps one store per organization and returns comments from every resource the
 * user can read, whatever resource the request names, so the listener names its resource itself.
 */
const LISTEN_FILTER =
  '*[_type == "sanity.comment" && string::startsWith(target.document._ref, $resourcePrefix)]'

const RESOURCE_PREFIX_PROBE_ID = 'document'

/**
 * How long to wait before listening again while the organization has no comments store, by
 * attempt: the last delay repeats. Writing the first comment in the organization provisions the
 * store, and the next listen picks it up.
 */
const ORGANIZATION_STORE_RETRY_DELAYS = [30_000, 60_000] as const

/**
 * The start of the message the router sends when a routing key is missing: the key names the
 * organization, as in `Dataset for id "org:<organizationId>" not found`.
 */
const ORGANIZATION_NOT_FOUND_MESSAGE_START = 'Dataset for id "org:'

/**
 * Whether `err` is the listener's answer for an organization without a comments store. The router
 * has no routing key for the organization, so it rejects the listen with a 404 channel error. The
 * same 404 is sent for a missing dataset, with a `dataset:` key, so the key in the message is what
 * tells them apart.
 *
 * Matches on the error's name and payload rather than its class, so it holds for every copy of
 * `@sanity/client` in the bundle.
 *
 * @internal
 */
export function isOrganizationStoreMissingError(err: unknown): boolean {
  return (
    isRecord(err) &&
    err.name === 'ChannelError' &&
    isRecord(err.data) &&
    err.data.statusCode === 404 &&
    typeof err.data.message === 'string' &&
    err.data.message.startsWith(ORGANIZATION_NOT_FOUND_MESSAGE_START)
  )
}

/**
 * The listener has nothing to follow yet: the organization has no comments store, so the resource
 * has no comments. It is emitted in place of `welcome`, and the listener listens again on a timer,
 * or sooner when `retry` is called.
 *
 * @internal
 */
export interface CommentsApiEmptyEvent {
  type: 'empty'
}

/** @internal */
export type CommentsApiListenerEvent =
  | WelcomeEvent
  | ReconnectEvent
  | CommentsApiEmptyEvent
  | MutationEvent<CollaborationCommentDocument>

/**
 * The shared Comments API listener on the comments of one resource: the workspace dataset for
 * field comments, the addon dataset for task comments. Every comments store on that resource
 * follows it instead of opening a listener of its own.
 *
 * @internal
 */
export interface CommentsApiListenerStore {
  /**
   * `welcome` once the listener has connected, `reconnect` while it reconnects, and a mutation
   * event for every change to a comment on the resource, carrying the comment as `result` unless
   * it was deleted.
   *
   * `empty` while the organization has no comments store yet. The listener is rejected then, and
   * it listens again on a timer, or sooner when `retry` is called, until the store exists and
   * `welcome` arrives.
   *
   * Fetch on `welcome`, the first time and again after every reconnect. Every subscriber gets
   * every change, so keep only the comments your query reads. Transitions are relative to all
   * comments on the resource, not to your query: a comment edited out of it arrives as an
   * `update`.
   */
  events: Observable<CommentsApiListenerEvent>
  /**
   * Listen again now if the listener is waiting because the organization has no comments store.
   * Creating a comment provisions the store, so the next listen can connect without waiting out
   * the timer. Does nothing when the listener is not waiting.
   */
  retry: () => void
}

/**
 * The start of the `target.document._ref` of every comment on the client's resource
 * (`dataset:<projectId>.<dataset>:`), taken from the client's own reference format.
 *
 * @internal
 */
export function getCommentsResourcePrefix(client: SanityClient): string {
  const ref = client.collaboration.comments.getTargetDocumentRef(RESOURCE_PREFIX_PROBE_ID)
  return ref.slice(0, -RESOURCE_PREFIX_PROBE_ID.length)
}

/**
 * Shares the listener between its subscribers, as `shareListenerEvents` does, and replays `empty`
 * too: a subscriber that arrives while the organization has no store must not wait for a
 * `welcome` that may be minutes away.
 */
function shareCommentsListenerEvents(): MonoTypeOperatorFunction<CommentsApiListenerEvent> {
  return shareReplayLatest<CommentsApiListenerEvent>({
    predicate: (event) =>
      event.type === 'welcome' || event.type === 'reconnect' || event.type === 'empty',
    resetOnRefCountZero: () => timer(LISTENER_RESET_DELAY),
  })
}

/** @internal */
export interface CommentsApiListenerStoreOptions {
  /** A client configured for the Comments API: `collaboration.organizationId` and its resource */
  client: SanityClient
}

/** @internal */
export function createCommentsApiListenerStore({
  client,
}: CommentsApiListenerStoreOptions): CommentsApiListenerStore {
  // One signal for the life of the store. A listen that is waiting subscribes to it; an emission
  // while nothing is waiting has no subscriber and does nothing.
  const retry$ = new Subject<void>()

  const events = defer(() => {
    // Per subscription: a fresh subscription, such as the one after a resume, starts the backoff
    // again. A `welcome` means the store exists, so the next miss starts it again too.
    let missingStoreRetries = 0

    return client.collaboration.comments
      .listen(
        LISTEN_FILTER,
        {resourcePrefix: getCommentsResourcePrefix(client)},
        {
          events: ['welcome', 'mutation', 'reconnect'],
          includeResult: true,
          includeAllVersions: true,
          visibility: 'query',
          tag: 'comments-store',
        },
      )
      .pipe(
        filter(
          (
            event: ListenEvent<CollaborationCommentDocument>,
          ): event is WelcomeEvent | ReconnectEvent | MutationEvent<CollaborationCommentDocument> =>
            event.type === 'welcome' || event.type === 'reconnect' || event.type === 'mutation',
        ),
        tap((event) => {
          if (event.type === 'welcome') missingStoreRetries = 0
        }),
        // The organization has no comments store yet: the listener is rejected, so tell the
        // subscribers there is nothing to follow and listen again on a timer. Any other error
        // goes on to the subscribers as it is.
        catchError((err, caught) => {
          if (!isOrganizationStoreMissingError(err)) return throwError(() => err)
          const delay =
            ORGANIZATION_STORE_RETRY_DELAYS[
              Math.min(missingStoreRetries, ORGANIZATION_STORE_RETRY_DELAYS.length - 1)
            ]
          missingStoreRetries += 1
          const empty: CommentsApiEmptyEvent = {type: 'empty'}
          // `take(1)`: the retry signal stays open, and without it every later retry would
          // subscribe to the source again.
          return concat(
            of(empty),
            race(timer(delay), retry$).pipe(
              take(1),
              mergeMap(() => caught),
            ),
          )
        }),
      )
  }).pipe(
    // A paused listener reconnects like a dropped one: the comments refetch on its `welcome`,
    // and a subscriber that arrives while it is paused waits for that `welcome`
    pauseWhileDocumentHidden({onPause: (): ReconnectEvent => ({type: 'reconnect'})}),
    shareCommentsListenerEvents(),
  )

  return {events, retry: () => retry$.next()}
}
