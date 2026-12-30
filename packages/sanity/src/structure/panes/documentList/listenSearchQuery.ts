import {type ClientPerspective, type ReconnectEvent, type SanityClient} from '@sanity/client'
import {type SanityInstance} from '@sanity/sdk'
import {
  asyncScheduler,
  defer,
  filter,
  map,
  merge,
  mergeMap,
  type Observable,
  of,
  partition,
  share,
  skipWhile,
  throttleTime,
  throwError,
  timer,
} from 'rxjs'
import {exhaustMapWithTrailing} from 'rxjs-exhaustmap-with-trailing'
import {scan} from 'rxjs/operators'
import {type SanityDocumentLike, type Schema, type SearchStrategy} from 'sanity'

import {compileFieldPath} from '../../../core/search/common/compileFieldPath'
import {getSearchableTypes} from '../../../core/search/common/getSearchableTypes'
import {
  type SearchFactoryOptions,
  type SearchOptions,
  type SearchSort,
} from '../../../core/search/common/types'
import {createSearch} from '../../../core/search/search'
import {pauseWhileDocumentHidden} from '../../../core/store/listenerGate/listenerGate'
import {retryTransientFetch} from '../../../core/util/fetchErrors'
import {reconnectListener} from '../../../core/util/reconnectListener'
import {createSWR} from '../../../core/util/rxSwr'
import {toStaticSortOrder} from './helpers'
import {createSdkQueryStoreClient} from './sdkQueryStoreClient'
import {type SortOrder} from './types'

interface ListenQueryOptions {
  client: SanityClient
  /** PROTOTYPE path A: fetch and stay live through the SDK query store instead of `client`. */
  sdkInstance?: SanityInstance
  filter: string
  limit: number
  params: Record<string, unknown>
  schema: Schema
  searchQuery: string
  sort: SortOrder
  perspective?: ClientPerspective
  /**
   * The selected editing variant as a bare variant id. When set, the list resolves documents as
   * seen through that variant, on top of `perspective`.
   */
  variant?: string
  staticTypeNames?: string[] | null
  maxFieldDepth?: number
  partialIndexFieldPaths?: SearchFactoryOptions['partialIndexFieldPaths']
  searchStrategy?: SearchStrategy
  /**
   * Whether to rank results by relevance when a search term is present.
   * Defaults to `true`. See {@link resolveSearchOrdering}.
   */
  sortByRelevance?: boolean
}

export type SearchQueryEvent =
  | {
      type: 'reconnect'
    }
  | {type: 'result'; documents: SanityDocumentLike[]; connected: boolean}

/**
 * The listener failed before it connected: the list is fetched for it as it is for `welcome`, but
 * it is not live until the listener connects and the list is fetched again.
 */
const LISTENER_UNAVAILABLE = {type: 'unavailable'} as const

export interface SearchQueryState {
  connected: boolean
  fromCache: boolean
  documents: SanityDocumentLike[]
}

const swr = createSWR<{connected: boolean; documents: SanityDocumentLike[]}>({maxSize: 100})

/**
 * Resolve the score/sort options for a list pane search request.
 *
 * When a search term is present, results are ranked by relevance so the most
 * relevant documents surface first (matching the behaviour of global search).
 * The configured/selected sort order is preserved as a tiebreaker. With an
 * empty query there are no scores to sort by, so the configured order is kept
 * untouched.
 *
 * The two search strategies express relevance differently:
 * - `groq2024` is driven by the presence of a `_score` sort entry, which
 *   activates the server-side `score(boost(...))` pipeline.
 * - `groqLegacy` computes scores client-side and sorts by them unless
 *   `skipSortByScore` is set.
 *
 * @internal
 */
export function resolveSearchOrdering(options: {
  searchQuery: string
  sortBy: SearchSort[]
  searchStrategy?: SearchStrategy
  /**
   * Whether to rank by relevance when a search term is present. Defaults to
   * `true`. Set to `false` when the editor has explicitly chosen one of the
   * configured orderings instead of relevance.
   */
  useRelevance?: boolean
}): {skipSortByScore: boolean; sort: SearchSort[]} {
  const {searchQuery, sortBy, searchStrategy, useRelevance = true} = options
  const sortByRelevance = Boolean(searchQuery) && useRelevance

  if (!sortByRelevance) {
    return {skipSortByScore: true, sort: sortBy}
  }

  // `groqLegacy` cannot order by a projected `_score` field, so it relies on
  // client-side score sorting (`skipSortByScore: false`) with the configured
  // order kept as a tiebreaker. `groq2024` ranks by relevance by prepending a
  // `_score` sort entry.
  if (searchStrategy === 'groqLegacy') {
    return {skipSortByScore: false, sort: sortBy}
  }

  return {
    skipSortByScore: false,
    sort: [{field: '_score', direction: 'desc'}, ...sortBy],
  }
}

export function listenSearchQuery(options: ListenQueryOptions): Observable<SearchQueryState> {
  const {
    client,
    sdkInstance,
    schema,
    sort,
    perspective,
    variant,
    limit,
    params,
    filter: groqFilter,
    searchQuery,
    staticTypeNames,
    sortByRelevance,
    maxFieldDepth,
    partialIndexFieldPaths,
    searchStrategy,
  } = options
  const sortBy = sort.by
  // PROTOTYPE path A: reads go through the SDK query store and stay live.
  const readClient = sdkInstance ? createSdkQueryStoreClient(client, sdkInstance) : client

  // Listen for changes with the given filter and params, and whenever a change occurs, we want to
  // re-fetch the documents that match the search query (see below).
  // We use a separate listener since the search query is too large to use in a listen query.
  const studioEvents$ = defer(() => {
    return client
      .listen(`*[${groqFilter}]`, params, {
        events: ['welcome', 'mutation', 'reconnect'],
        includeAllVersions: true,
        includeResult: false,
        visibility: 'query',
        tag: 'listen-search-query',
      })
      .pipe(
        // Applied before the gate so every connection, including one opened when the page is
        // shown again, gets its own reconnects and connect timeout, and time spent paused never
        // counts towards them.
        reconnectListener(),
        mergeMap((ev, i) => {
          // When a connection is successfully established, the first event will be 'welcome'
          if (i > 0 || ev.type === 'welcome') {
            return of(ev)
          }
          // If we can't establish a connection to the /listen endpoint, the first event we receive will be 'reconnect'
          if (ev.type === 'reconnect') {
            return of(LISTENER_UNAVAILABLE)
          }
          // if it's neither welcome nor reconnect, something unexpected has happened.
          return throwError(() => new Error(`Received unexpected type of first event "${ev.type}"`))
        }),
        // The list keeps its documents and shows that it is reconnecting until the new
        // connection's `welcome` fetches them again
        pauseWhileDocumentHidden({onPause: (): ReconnectEvent => ({type: 'reconnect'})}),
      )
  }).pipe(
    // A pause before the first 'welcome' has nothing to report: the list has not connected yet
    skipWhile((ev) => ev.type === 'reconnect'),
    share(),
  )
  // PROTOTYPE path A: no Studio listener. One synthetic `welcome` starts the fetch, and the SDK
  // query store keeps every read live, so the search below re-emits on each Live Content API
  // refetch.
  const events$: typeof studioEvents$ = sdkInstance
    ? (of({type: 'welcome', listenerName: 'sdk-query-store'}) as unknown as typeof studioEvents$)
    : studioEvents$

  const [fetchTriggers$, mutationAndReconnect$] = partition(
    events$,
    (ev) => ev.type === 'welcome' || ev.type === 'unavailable',
  )
  const [reconnect$, mutation$] = partition(mutationAndReconnect$, (ev) => ev.type === 'reconnect')

  const swrKey = JSON.stringify({
    fiilter: groqFilter,
    limit,
    params,
    searchQuery,
    perspective,
    variant,
    sort: toStaticSortOrder(sort),
    staticTypeNames,
  })

  return merge(
    fetchTriggers$,
    // Unthrottled, like `welcome`, so a throttled 'reconnect' can never arrive after the
    // `welcome` of the connection that replaced it and leave the list reconnecting
    reconnect$,
    mutation$.pipe(throttleTime(1000, asyncScheduler, {leading: true, trailing: true})),
  ).pipe(
    exhaustMapWithTrailing((event): Observable<SearchQueryEvent> => {
      if (event.type === 'reconnect') {
        return of(event)
      }
      // Get the types names to use for searching.
      // If we have a static list of types, we can skip fetching the types and use the static list.
      const typeNames$ = staticTypeNames
        ? of(staticTypeNames)
        : readClient.observable
            .fetch(
              `array::unique(*[${groqFilter}][]._type)`,
              params,
              sdkInstance ? {perspective} : undefined,
            )
            .pipe(retryTransientFetch())

      // Use the type names to create a search query and fetch the documents that match the query.
      return typeNames$.pipe(
        mergeMap((typeNames: string[]) => {
          const types = getSearchableTypes(schema, staticTypeNames || []).filter((type) => {
            if (typeNames.includes(type.name)) {
              // Validate every sort field against the schema in strict
              // mode. `compileFieldPath` throws an `Error` for unknown
              // fields, paths into non-object types, range slices,
              // multi-type array access, etc.
              for (const entry of sort.by) {
                if (!entry.field) {
                  continue
                }
                compileFieldPath(type, entry.field, {strict: true})
              }
              return true
            }
            return false
          })

          const search = createSearch(types, readClient, {
            filter: groqFilter,
            params,
            strategy: searchStrategy,
            maxDepth: maxFieldDepth,
            partialIndexFieldPaths,
            variant,
          })

          const doFetch = () => {
            const searchTerms = {
              query: searchQuery || '',
              types,
            }

            const {skipSortByScore, sort} = resolveSearchOrdering({
              searchQuery: searchQuery || '',
              sortBy,
              searchStrategy,
              useRelevance: sortByRelevance,
            })

            const searchOptions: SearchOptions = {
              comments: [`findability-source: ${searchQuery ? 'list-query' : 'list'}`],
              limit,
              skipSortByScore,
              sort,
              perspective,
              variant,
            }

            return search(searchTerms, searchOptions).pipe(
              // A failed fetch would end the list, close its listener and show the error screen.
              retryTransientFetch(),
              map((result) => result.hits.map(({hit}) => hit)),
              map((hits) => ({
                type: 'result' as const,
                documents: hits,
                connected: event.type !== 'unavailable',
              })),
            )
          }

          if (event.type === 'mutation' && event.visibility !== 'query') {
            // Even though the listener request specifies visibility=query, the events are not guaranteed to be delivered with visibility=query
            // If the event we are responding to arrives with visibility != query, we add a little delay to allow for the updated document to be available for queries
            // See https://www.sanity.io/docs/listening#visibility-c4786e55c3ff
            return timer(1200).pipe(mergeMap(doFetch))
          }
          return doFetch()
        }),
      )
    }),
    scan(
      (
        acc: null | {connected: boolean; documents: SanityDocumentLike[]},
        event: SearchQueryEvent,
      ) => ({
        connected: event.type === 'result' && event.connected,
        documents: event.type === 'result' ? event.documents : acc?.documents || [],
      }),
      null as null | {connected: boolean; documents: SanityDocumentLike[]},
    ),
    filter((v) => v !== null),
    swr(swrKey),
    map(({fromCache, value}): SearchQueryState => ({fromCache, ...value})),
  )
}
