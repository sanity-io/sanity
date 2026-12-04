import {
  type LiveEvent,
  type RawQueryResponse,
  type SanityClient,
  type SyncTag,
} from '@sanity/client'
import {uuid} from '@sanity/uuid'
import {dequal} from 'dequal/lite'
import {
  type ActorRefFromLogic,
  and,
  assign,
  enqueueActions,
  fromObservable,
  fromPromise,
  raise,
  setup,
  type SnapshotFrom,
  stateIn,
} from 'xstate'

import {queryRequestMethod} from '../../util/queryRequestMethod'
import {getPayloadBytes} from '../util/payloadSize'
import {fetchWithNetwork, type QueryNetwork} from '../util/queryNetwork'
import {getLiveRefetchTags} from '../util/syncTags'
import {
  type FetchHistoryEntry,
  type FetchReason,
  type HistoryResult,
  type QueryRequest,
  type ResultChange,
  type VisionResponseMeta,
} from './types'

export const MAX_HISTORY_ENTRIES = 100
/**
 * Results kept on history entries besides the latest one, which is on screen anyway. Automatic
 * refetching adds a result with every relevant change, so only the most recent ones stay
 */
export const MAX_KEPT_RESULTS = 10
/** Results larger than this (as compact JSON) are neither compared nor kept once superseded */
export const MAX_COMPARED_RESULT_BYTES = 1_000_000
/**
 * Connection attempts in a row the Live Content API may fail before the subscription gives up.
 * The client retries a failing connection once a second and never errors on its own, so without
 * a limit a broken endpoint is called forever and nothing says so
 */
export const MAX_LIVE_RECONNECTS = 3

export interface QueryRunnerContext {
  tabId: string
  /** The request of the latest fetch; live refetches replay it */
  request: QueryRequest | undefined
  /** The request the shown `result` and `meta` belong to */
  settledRequest: QueryRequest | undefined
  /**
   * Sync tags of the last successful response, kept while later fetches of the same request
   * fail so live events keep matching and retry it
   */
  syncTags: SyncTag[] | undefined
  /** URL of the request `syncTags` were computed for */
  syncTagsUrl: string | undefined
  reason: FetchReason
  /** When the latest fetch started, as wall-clock time for the history entry */
  startedAt: number
  /** The same moment on the `performance.now()` clock, which round trips are measured with */
  startedClock: number
  /** URL of the latest request, available as soon as a fetch starts */
  url: string | undefined
  result: unknown
  error: Error | undefined
  meta: VisionResponseMeta | undefined
  history: FetchHistoryEntry[]
  liveClient: SanityClient | undefined
  liveError: Error | undefined
  /**
   * Whether the subscription is connected: the Live Content API sent its welcome, and neither a
   * reconnect nor a go-away since. A change made before then refetches nothing
   */
  liveConnected: boolean
  /** Connection attempts that failed in a row, since the latest welcome */
  liveReconnects: number
  /**
   * What the paused subscription heard that would have refetched the query: the matched sync
   * tags of every relevant event and the latest event's id, replayed as one refetch on resume
   */
  liveMissed: {matchedTags: SyncTag[]; eventId: string | undefined} | undefined
}

export type QueryRunnerEvent =
  | {type: 'fetch'; request: QueryRequest; reason: FetchReason}
  | {type: 'cancel'}
  | {type: 'clear'}
  /** Starts the subscription, or resumes a paused one when the client is the same */
  | {type: 'live.enable'; client: SanityClient}
  /** Keeps the subscription but stops refetching, remembering relevant events instead */
  | {type: 'live.pause'}
  | {type: 'live.disable'}

export interface QueryRunnerInput {
  tabId: string
}

function toError(value: unknown): Error {
  return value instanceof Error ? value : new Error(String(value))
}

function liveEventId(event: LiveEvent | undefined): string | undefined {
  return event && 'id' in event && typeof event.id === 'string' ? event.id : undefined
}

/**
 * Whether the subscription is connected once it has delivered `event`: the welcome comes once
 * the connection reports changes, and a reconnect or a go-away (the server closed or turned down
 * the connection) means it reports none until the next welcome
 */
function isLiveConnectedAfter(event: LiveEvent | undefined, connected: boolean): boolean {
  if (event?.type === 'welcome') return true
  if (event?.type === 'reconnect' || event?.type === 'goaway') return false
  return connected
}

/** The failed connection attempts in a row once `event` arrived: a welcome ends the streak */
function liveReconnectsAfter(event: LiveEvent | undefined, reconnects: number): number {
  if (event?.type === 'welcome') return 0
  if (event?.type === 'reconnect') return reconnects + 1
  return reconnects
}

/**
 * The sync tags a live event matched, when it should refetch the tab's query: an empty list for
 * a restart, `null` for an irrelevant event
 */
function relevantLiveTags(
  context: QueryRunnerContext,
  event: LiveEvent | undefined,
  {paused}: {paused: boolean},
): SyncTag[] | null {
  if (context.request === undefined) return null
  // A paused subscription has already connected, so a welcome means it reconnected, and changes
  // made while it was down sent no message
  if (paused && event?.type === 'welcome') return []
  const matched = getLiveRefetchTags(event, context.syncTags)
  if (matched === null) return null
  // The tags belong to the response shown; a message matching them says nothing about a
  // different request in flight, which would only be restarted by it. A restart (no tags)
  // replays whatever the current request is
  return matched.length === 0 || context.request.url === context.syncTagsUrl ? matched : null
}

function appendHistory(
  history: FetchHistoryEntry[],
  entry: FetchHistoryEntry,
): FetchHistoryEntry[] {
  let kept = 0
  return [entry, ...history].slice(0, MAX_HISTORY_ENTRIES).map((item, index) => {
    if (index === 0 || item.result === undefined) return item
    if (kept < MAX_KEPT_RESULTS && item.result.bytes <= MAX_COMPARED_RESULT_BYTES) {
      kept++
      return item
    }
    return {...item, result: undefined}
  })
}

function compareWithPrevious(
  history: FetchHistoryEntry[],
  next: HistoryResult,
): ResultChange | undefined {
  const previous = history.find((entry) => entry.status === 'ok')
  if (previous === undefined) return undefined
  // The latest successful result is only dropped for its size, so a missing one is too large too
  if (
    previous.result === undefined ||
    previous.result.bytes > MAX_COMPARED_RESULT_BYTES ||
    next.bytes > MAX_COMPARED_RESULT_BYTES
  ) {
    return 'too-large'
  }
  return dequal(previous.result.value, next.value) ? 'unchanged' : 'changed'
}

/**
 * Runs the GROQ queries of one tab and keeps the response, the fetch history and the live
 * (sync tag) subscription. The `request` region owns the fetch lifecycle; a new `fetch` event
 * while one is in flight aborts it through the promise actor's signal and starts over. The `live`
 * region subscribes to the Live Content API while enabled and raises a `fetch` whenever an event
 * carries a sync tag from the last response. While paused (its tab is in the background) the
 * subscription stays up but only remembers relevant events, and resuming refetches once if any
 * arrived.
 */
export const queryRunnerMachine = setup({
  types: {} as {
    context: QueryRunnerContext
    events: QueryRunnerEvent
    input: QueryRunnerInput
  },
  actors: {
    runQuery: fromPromise<
      {response: RawQueryResponse<unknown>; network: QueryNetwork | undefined},
      {request: QueryRequest; lastLiveEventId: string | undefined}
    >(({input, signal}) =>
      fetchWithNetwork(input.request.client, input.request.query, input.request.params, {
        filterResponse: false,
        resultSourceMap: input.request.resultSourceMap,
        // Per request: the client ignores a configured `useCdn` while it signs in with a cookie
        useCdn: input.request.useCdn,
        // The live event that triggered the refetch, so the CDN does not answer from its cache
        lastLiveEventId: input.lastLiveEventId,
        tag: 'vision',
        signal,
      }),
    ),
    liveEvents: fromObservable<LiveEvent, {client: SanityClient}>(({input}) =>
      input.client.live.events({includeDrafts: true, tag: 'vision'}),
    ),
  },
  guards: {
    hasResponse: ({context}) => context.settledRequest !== undefined,
  },
  actions: {
    storeRequest: assign({
      request: ({context, event}) => (event.type === 'fetch' ? event.request : context.request),
      reason: ({context, event}) => (event.type === 'fetch' ? event.reason : context.reason),
      // Any fetch brings the result up to date, so the events a paused subscription heard are moot
      liveMissed: undefined,
    }),
    markStarted: assign({
      startedAt: () => Date.now(),
      startedClock: () => performance.now(),
      url: ({context}) => context.request?.url,
      error: undefined,
    }),
    // A cancelled fetch leaves the previous response on screen, so the request goes back to it
    restoreSettledRequest: assign({
      request: ({context}) => context.settledRequest,
      url: ({context}) => context.settledRequest?.url,
      error: undefined,
    }),
    clearResponse: assign({
      request: undefined,
      settledRequest: undefined,
      syncTags: undefined,
      syncTagsUrl: undefined,
      url: undefined,
      result: undefined,
      error: undefined,
      meta: undefined,
    }),
    storeLiveClient: assign({
      liveClient: ({context, event}) =>
        event.type === 'live.enable' ? event.client : context.liveClient,
      liveError: undefined,
    }),
    clearLiveMissed: assign({liveMissed: undefined}),
    trackLiveConnection: assign(({context}, params: {liveEvent: LiveEvent | undefined}) => ({
      liveConnected: isLiveConnectedAfter(params.liveEvent, context.liveConnected),
      liveReconnects: liveReconnectsAfter(params.liveEvent, context.liveReconnects),
    })),
  },
}).createMachine({
  id: 'queryRunner',
  type: 'parallel',
  context: ({input}) => ({
    tabId: input.tabId,
    request: undefined,
    settledRequest: undefined,
    syncTags: undefined,
    syncTagsUrl: undefined,
    reason: {type: 'manual'},
    startedAt: 0,
    startedClock: 0,
    url: undefined,
    result: undefined,
    error: undefined,
    meta: undefined,
    history: [],
    liveClient: undefined,
    liveError: undefined,
    liveConnected: false,
    liveReconnects: 0,
    liveMissed: undefined,
  }),
  states: {
    request: {
      initial: 'idle',
      on: {
        fetch: {target: '.fetching', actions: 'storeRequest'},
        clear: {target: '.idle', actions: 'clearResponse'},
      },
      states: {
        idle: {},
        fetching: {
          entry: 'markStarted',
          invoke: {
            src: 'runQuery',
            input: ({context}) => ({
              request: context.request as QueryRequest,
              lastLiveEventId:
                context.request?.useCdn && context.reason.type === 'live'
                  ? context.reason.eventId
                  : undefined,
            }),
            onDone: {
              target: 'settled',
              actions: assign(({context, event}) => {
                const {response, network} = event.output
                const e2eMs = performance.now() - context.startedClock
                const meta: VisionResponseMeta = {
                  url: context.request?.url || '',
                  method:
                    network?.method ??
                    queryRequestMethod(context.request?.query ?? '', context.request?.params ?? {}),
                  ms: response.ms,
                  e2eMs,
                  payloadBytes: getPayloadBytes(response.result),
                  syncTags: response.syncTags || [],
                  resultSourceMap: response.resultSourceMap,
                  network,
                }
                const historyResult: HistoryResult = {
                  value: response.result,
                  bytes: meta.payloadBytes,
                }
                return {
                  settledRequest: context.request,
                  syncTags: meta.syncTags,
                  syncTagsUrl: context.request?.url,
                  result: response.result,
                  error: undefined,
                  meta,
                  history: appendHistory(context.history, {
                    id: uuid(),
                    requestedAt: new Date(context.startedAt).toISOString(),
                    reason: context.reason,
                    url: meta.url,
                    query: context.request?.query ?? '',
                    params: context.request?.params ?? {},
                    status: 'ok',
                    ms: response.ms,
                    e2eMs,
                    errorMessage: undefined,
                    network,
                    result: historyResult,
                    resultChange: compareWithPrevious(context.history, historyResult),
                  }),
                }
              }),
            },
            onError: {
              target: 'failed',
              actions: assign(({context, event}) => {
                const error = toError(event.error)
                // The previous response is gone from the screen. Its sync tags live on while the
                // failed fetch was for the same request, so relevant content changes still retry
                // it; tags of another request would only retry this one on unrelated changes
                const sameRequest = context.request?.url === context.syncTagsUrl
                return {
                  settledRequest: undefined,
                  result: undefined,
                  meta: undefined,
                  syncTags: sameRequest ? context.syncTags : undefined,
                  syncTagsUrl: sameRequest ? context.syncTagsUrl : undefined,
                  error,
                  history: appendHistory(context.history, {
                    id: uuid(),
                    requestedAt: new Date(context.startedAt).toISOString(),
                    reason: context.reason,
                    url: context.request?.url || '',
                    query: context.request?.query ?? '',
                    params: context.request?.params ?? {},
                    status: 'error',
                    ms: undefined,
                    e2eMs: performance.now() - context.startedClock,
                    errorMessage: error.message,
                    network: undefined,
                    result: undefined,
                    resultChange: undefined,
                  }),
                }
              }),
            },
          },
          on: {
            cancel: [
              {guard: 'hasResponse', target: 'settled', actions: 'restoreSettledRequest'},
              {target: 'idle', actions: 'clearResponse'},
            ],
          },
        },
        settled: {},
        failed: {},
      },
    },
    live: {
      initial: 'off',
      states: {
        off: {
          entry: assign({
            liveError: undefined,
            liveConnected: false,
            liveReconnects: 0,
            liveMissed: undefined,
          }),
          on: {
            'live.enable': {target: 'on', actions: 'storeLiveClient'},
          },
        },
        on: {
          initial: 'active',
          // A new subscription, which connects once its welcome arrives
          entry: assign({liveConnected: false, liveReconnects: 0}),
          invoke: {
            src: 'liveEvents',
            input: ({context}) => ({client: context.liveClient as SanityClient}),
            onSnapshot: [
              // The connection keeps failing: stop retrying and report it
              {
                guard: ({context, event}) =>
                  liveReconnectsAfter(event.snapshot.context, context.liveReconnects) >=
                  MAX_LIVE_RECONNECTS,
                target: 'failed',
                actions: assign({
                  liveError: () =>
                    new Error(
                      `Could not connect to the live events endpoint after ${MAX_LIVE_RECONNECTS} attempts`,
                    ),
                  liveConnected: false,
                }),
              },
              {
                guard: and([
                  stateIn({live: {on: 'active'}}),
                  ({context, event}) =>
                    relevantLiveTags(context, event.snapshot.context, {paused: false}) !== null,
                ]),
                actions: [
                  {
                    type: 'trackLiveConnection',
                    params: ({event}) => ({liveEvent: event.snapshot.context}),
                  },
                  raise(({context, event}) => {
                    const liveEvent = event.snapshot.context
                    const eventId = liveEventId(liveEvent)
                    return {
                      type: 'fetch' as const,
                      request: context.request as QueryRequest,
                      reason: {
                        type: 'live' as const,
                        matchedTags: relevantLiveTags(context, liveEvent, {paused: false}) ?? [],
                        ...(eventId === undefined ? {} : {eventId}),
                      },
                    }
                  }),
                ],
              },
              {
                guard: and([
                  stateIn({live: {on: 'paused'}}),
                  ({context, event}) =>
                    relevantLiveTags(context, event.snapshot.context, {paused: true}) !== null,
                ]),
                actions: [
                  {
                    type: 'trackLiveConnection',
                    params: ({event}) => ({liveEvent: event.snapshot.context}),
                  },
                  assign({
                    liveMissed: ({context, event}) => {
                      const liveEvent = event.snapshot.context
                      const matched = relevantLiveTags(context, liveEvent, {paused: true}) ?? []
                      const previous = context.liveMissed?.matchedTags ?? []
                      return {
                        matchedTags: [...new Set([...previous, ...matched])],
                        eventId: liveEventId(liveEvent) ?? context.liveMissed?.eventId,
                      }
                    },
                  }),
                ],
              },
              // An event that refetches nothing still tells whether the subscription is connected
              {
                actions: {
                  type: 'trackLiveConnection',
                  params: ({event}) => ({liveEvent: event.snapshot.context}),
                },
              },
            ],
            onError: {
              target: 'failed',
              actions: assign({liveError: ({event}) => toError(event.error), liveConnected: false}),
            },
          },
          on: {
            'live.disable': {target: 'off'},
            'live.enable': [
              // Back on the same subscription: resume, catching up on what it heard while paused
              {
                guard: ({context, event}) => event.client === context.liveClient,
                target: '.active',
              },
              // A new client (for instance after switching dataset) needs a new subscription
              {target: 'on', reenter: true, actions: ['storeLiveClient', 'clearLiveMissed']},
            ],
          },
          states: {
            active: {
              // One refetch for everything heard while paused, and none when nothing relevant was
              entry: enqueueActions(({context, enqueue}) => {
                const missed = context.liveMissed
                if (!missed || context.request === undefined) return
                enqueue.raise({
                  type: 'fetch',
                  request: context.request,
                  reason: {
                    type: 'live',
                    matchedTags: missed.matchedTags,
                    ...(missed.eventId === undefined ? {} : {eventId: missed.eventId}),
                  },
                })
              }),
              on: {
                'live.pause': {target: 'paused'},
              },
            },
            paused: {},
          },
        },
        failed: {
          on: {
            'live.disable': {target: 'off'},
            'live.enable': {target: 'on', actions: 'storeLiveClient'},
          },
        },
      },
    },
  },
})

export type QueryRunnerRef = ActorRefFromLogic<typeof queryRunnerMachine>
export type QueryRunnerSnapshot = SnapshotFrom<typeof queryRunnerMachine>

export type RequestStatus = 'idle' | 'fetching' | 'settled' | 'failed'

export function selectRequestStatus(snapshot: QueryRunnerSnapshot): RequestStatus {
  if (snapshot.matches({request: 'fetching'})) return 'fetching'
  if (snapshot.matches({request: 'failed'})) return 'failed'
  if (snapshot.matches({request: 'settled'})) return 'settled'
  return 'idle'
}

export function selectIsFetching(snapshot: QueryRunnerSnapshot): boolean {
  return snapshot.matches({request: 'fetching'})
}

/** Live refetching is on and its subscription connected, so changes from now on refetch */
export function selectLiveConnected(snapshot: QueryRunnerSnapshot): boolean {
  return snapshot.matches({live: 'on'}) && snapshot.context.liveConnected
}
