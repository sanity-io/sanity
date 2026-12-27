import {type SanityClient} from '@sanity/client'
import {
  type MendozaPatch,
  type SanityDocument,
  type TransactionLogEventWithEffects,
} from '@sanity/types'
import {BehaviorSubject, concatMap, filter, map, type Observable, take, tap} from 'rxjs'

import {getDraftId, getPublishedId, isVersionId} from '../../util/draftUtils'
import {type DocumentVariantType, getDocumentVariantType} from '../../util/getDocumentVariantType'
import {type DocumentRemoteMutationEvent} from '../document/buffered-doc/types'
import {type WithVersion} from '../document/document-pair/checkoutPair'
import {remoteSnapshots} from '../document/document-pair/remoteSnapshots'
import {getEditEvents, getEffectState, toUpdateLiveDocumentEvents} from './getEditEvents'
import {remoteMutationToTransaction} from './utils'

interface GetRemoteTransactionsSubscriptionOptions {
  client: SanityClient
  documentId: string
  documentType: string
  documentVariantType$: Observable<DocumentVariantType>
  isLiveEdit: boolean
  onRefetch: () => void
  /** Called with the document when the viewed document is created. */
  onDocumentCreated: (document: SanityDocument) => void
}

/** What the events store should do with an incoming remote mutation. */
export type RemoteMutationVerdict =
  | 'ignore'
  | 'refetch'
  | 'created'
  | 'refetch-and-clear'
  | 'append'

/**
 * Decides how the events store should react to a remote mutation, given the variant being viewed.
 *
 * `documentVersion` is the slot of the document pair the viewed document is listened on
 * (`remoteMutation.version` uses the same values), derived from its id. It differs from
 * `documentVariantType` for variant documents: their ids are always `versions.<scope>.<id>`, so
 * they are listened on the `version` slot even when they are the published or draft variant.
 *
 * - `'ignore'`: the mutation is for a *different* document than the one being viewed.
 * - `'refetch'`: mutation on a published document (non-liveEdit) — publishes/unpublishes are
 *   lifecycle events the API must provide.
 * - `'created'`: effect state `'created'` — the event list changed shape, so accumulated remote
 *   transactions are stale and must be cleared. The document now exists, so what it is (a draft
 *   variant created by typing, for one) can be read from it.
 * - `'refetch-and-clear'`: effect state `'deleted'` — as `'created'`, without a document to read.
 * - `'append'`: effect state `'modified'` — the mutation can be synthesized locally as an edit
 *   event and appended to the accumulated remote transactions.
 */
export function classifyRemoteMutation(
  remoteMutation: WithVersion<DocumentRemoteMutationEvent>,
  {
    documentVersion,
    documentVariantType,
    isLiveEdit,
  }: {
    documentVersion: DocumentVariantType
    documentVariantType: DocumentVariantType
    isLiveEdit: boolean
  },
): RemoteMutationVerdict {
  if (remoteMutation.version !== documentVersion) {
    return 'ignore'
  }
  if (documentVariantType === 'published' && !isLiveEdit) {
    return 'refetch'
  }
  const effectState = getEffectState({
    apply: remoteMutation.effects.apply as MendozaPatch,
    revert: remoteMutation.effects.revert as MendozaPatch,
  })
  if (effectState === 'created') {
    return 'created'
  }
  if (effectState === 'deleted') {
    return 'refetch-and-clear'
  }
  return 'append'
}

/**
 * Sets up the real-time side of the events store: listens to remote mutations on the document
 * pair (draft + published + version when applicable) and executes the verdict returned by
 * {@link classifyRemoteMutation} for each mutation:
 *
 * - `'ignore'` → nothing happens.
 * - `'refetch'` → `onRefetch()`.
 * - `'created'` → `onDocumentCreated(head)`, then as `'refetch-and-clear'`.
 * - `'refetch-and-clear'` → `onRefetch()` and the accumulated transactions are cleared.
 * - `'append'` → the mutation is converted via `remoteMutationToTransaction` and appended to
 *   `remoteTransactions$`; `remoteEdits$` groups those transactions with `getEditEvents`, then
 *   projects them to `updateLiveDocument` events when the document is live edit.
 *
 * Returns `remoteTransactions$` (consumed by `getDocumentChanges` for diffing while viewing the
 * latest version), `remoteEdits$` (merged into the events list), and `subscribe` which activates
 * the listener and returns the rxjs subscription.
 *
 * Known quirk: `remoteTransactions$` only resets on created/deleted effects, so it accumulates
 * without bound during long editing sessions (tracked as a known issue).
 */
export function getRemoteTransactionsSubscription({
  client,
  isLiveEdit,
  documentId,
  documentType,
  documentVariantType$,
  onRefetch,
  onDocumentCreated,
}: GetRemoteTransactionsSubscriptionOptions) {
  const remoteTransactions$ = new BehaviorSubject<TransactionLogEventWithEffects[]>([])
  const remoteEdits$ = remoteTransactions$.pipe(
    map((transactions) => getEditEvents(transactions, documentId)),
    map((events) => (isLiveEdit ? toUpdateLiveDocumentEvents(events) : events)),
  )

  const documentVersion = getDocumentVariantType(documentId)
  const onMutationReceived = (
    remoteMutation: WithVersion<DocumentRemoteMutationEvent> | null,
    documentVariantType: DocumentVariantType,
  ) => {
    if (!remoteMutation) return
    // If the remote mutation happened to a published document we need to re-fetch the events.
    // If it happens to a version, we need to add the mutation to the list of events.
    // If it happens to a draft: we need to decide if it looks like an event
    //       Looks like an event: we need to refetch the events list (e.g. publish, discard)
    //       Doesn't look like an event: we need to add the mutation to the list of events.
    const verdict = classifyRemoteMutation(remoteMutation, {
      documentVersion,
      documentVariantType,
      isLiveEdit,
    })
    switch (verdict) {
      case 'ignore':
        // The mutation is not for the current document variant, we don't need to do anything.
        return
      case 'refetch':
        onRefetch()
        return
      case 'created':
        onDocumentCreated(remoteMutation.head)
        onRefetch()
        remoteTransactions$.next([])
        return
      case 'refetch-and-clear':
        onRefetch()
        remoteTransactions$.next([])
        return
      case 'append':
        remoteTransactions$.next([
          ...remoteTransactions$.value,
          remoteMutationToTransaction(remoteMutation),
        ])
        return
      default:
        verdict satisfies never
    }
  }

  const remoteMutations$ = remoteSnapshots(
    client,
    {
      draftId: getDraftId(documentId),
      publishedId: getPublishedId(documentId),
      ...(isVersionId(documentId)
        ? {
            versionId: documentId,
          }
        : {}),
    },
    documentType,
  ).pipe(filter((event) => event.type === 'remoteMutation'))

  return {
    remoteTransactions$,
    remoteEdits$,
    // Listens from the start: mutations that arrive before the variant type is known (the
    // creation of the document among them) wait for it, in order.
    subscribe: () =>
      remoteMutations$
        .pipe(
          concatMap((remoteMutation) =>
            documentVariantType$.pipe(
              take(1),
              tap((documentVariantType) => onMutationReceived(remoteMutation, documentVariantType)),
            ),
          ),
        )
        .subscribe(),
  }
}
