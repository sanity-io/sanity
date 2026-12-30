import {
  ChannelError,
  ClientError,
  type ClientPerspective,
  type SanityClient,
  ServerError,
} from '@sanity/client'
import {type SanityInstance} from '@sanity/sdk'
import {useTelemetry} from '@sanity/telemetry/react'
import {observableCallback} from 'observable-callback'
import {useMemo, useState} from 'react'
import {useObservable} from 'react-rx'
import {concat, fromEvent, merge, NEVER, of, timer} from 'rxjs'
import {
  filter,
  map,
  mergeMap,
  scan,
  share,
  shareReplay,
  switchMap,
  take,
  takeUntil,
  withLatestFrom,
} from 'rxjs/operators'
import {useWorkspace} from 'sanity'

import {useSchema} from '../../../core/hooks/useSchema'
import {useSearchMaxFieldDepth} from '../../../core/studio/components/navbar/search/hooks/useSearchMaxFieldDepth'
import {catchWithCount} from '../../../core/util/catchWithCount'
import {measureFirstMatch} from '../../../core/util/measureFirstEmission'
import {DocumentListLoadTimeMeasured} from './__telemetry__/documentListSearch.telemetry'
import {DEFAULT_ORDERING, FULL_LIST_LIMIT, PARTIAL_PAGE_LIMIT} from './constants'
import {findStaticTypesInFilter, removePublishedWithDrafts} from './helpers'
import {listenSearchQuery} from './listenSearchQuery'
import {type DocumentListPaneItem, type SortOrder} from './types'

interface UseDocumentListOpts {
  client: SanityClient
  /** PROTOTYPE path A: when set, the list is fetched and kept live through the SDK query store. */
  sdkInstance?: SanityInstance
  filter: string
  perspective?: ClientPerspective
  /**
   * The selected editing variant as a bare variant id. When set, the list resolves documents as
   * seen through that variant, on top of `perspective`.
   */
  variant?: string
  params: Record<string, unknown>
  searchQuery: string | null
  sortOrder?: SortOrder
  /**
   * Whether to rank results by relevance when a search term is present.
   * Defaults to `true`.
   */
  searchSortByRelevance?: boolean
}

interface DocumentListState {
  error: {message: string} | null
  isLoadingFullList: boolean
  isLoading: boolean
  connected?: boolean
  isRetrying: boolean
  autoRetry: boolean
  canRetry: boolean
  retryCount: number
  fromCache?: boolean
  items: DocumentListPaneItem[]
}

const INITIAL_QUERY_STATE: DocumentListState = {
  error: null,
  isRetrying: false,
  retryCount: 0,
  autoRetry: false,
  canRetry: false,
  isLoading: true,
  isLoadingFullList: false,
  fromCache: false,
  items: [],
}

interface UseDocumentListHookValue extends DocumentListState {
  onRetry: () => void
  onLoadFullList: () => void
}

/**
 * Determine whether an error should be possible to retry
 * @param error - Any caught error
 */
function isRetriableError(error: unknown) {
  if (error instanceof ChannelError) {
    // Usually indicative of a bad or malformed request
    return false
  }
  if (error instanceof ServerError) {
    // >= 500
    return true
  }
  if (error instanceof ClientError) {
    // >= 400
    // note: 403 Forbidden makes sense to retry, because it's a potentially passing condition
    return error.statusCode === 403
  }
  return true
}

/**
 * @internal
 */
export function useDocumentList(opts: UseDocumentListOpts): UseDocumentListHookValue {
  const {
    client,
    sdkInstance,
    filter: searchFilter,
    params: paramsProp,
    sortOrder,
    searchQuery,
    perspective,
    variant,
    searchSortByRelevance = true,
  } = opts
  const {strategy: searchStrategy} = useWorkspace().search
  const schema = useSchema()
  const {maxFieldDepth, fieldPaths: partialIndexFieldPaths} = useSearchMaxFieldDepth(
    undefined,
    true,
  )
  const telemetry = useTelemetry()

  // Get the type name from the filter, if it is a simple type filter.
  const typeNameFromFilter = useMemo(
    () => findStaticTypesInFilter(searchFilter, paramsProp),
    [searchFilter, paramsProp],
  )

  const [[onRetry$, onRetry]] = useState(() => observableCallback())
  const [[onFetchFullList$, onLoadFullList]] = useState(() => observableCallback())

  const queryResults$ = useMemo(() => {
    const listenSearchQueryArgs = {
      client,
      sdkInstance,
      filter: searchFilter,
      limit: PARTIAL_PAGE_LIMIT,
      params: paramsProp,
      schema,
      perspective,
      variant,
      searchQuery: searchQuery || '',
      sort: sortOrder || DEFAULT_ORDERING,
      staticTypeNames: typeNameFromFilter,
      maxFieldDepth,
      partialIndexFieldPaths,
      searchStrategy,
      sortByRelevance: searchSortByRelevance,
    }

    const partialList$ = listenSearchQuery(listenSearchQueryArgs).pipe(
      measureFirstMatch(
        (event) => event.connected,
        (durationMs, data) => {
          telemetry.log(DocumentListLoadTimeMeasured, {
            durationMs: durationMs,
            searchStringLength: (searchQuery || '').length,
            returnedDocuments: data.documents.length,
            fromCache: data.fromCache,
          })
        },
      ),
      shareReplay({refCount: true, bufferSize: 1}),
    )

    // we want to fetch the full list if the last result of the partial list is at the limit
    const fullList$ = onFetchFullList$.pipe(
      withLatestFrom(partialList$),
      filter(([, result]) => result?.documents.length === PARTIAL_PAGE_LIMIT),
      // we want to set up the full list listener only once
      take(1),
      mergeMap(() =>
        concat(
          of({type: 'loadFullList' as const}),
          listenSearchQuery({...listenSearchQueryArgs, limit: FULL_LIST_LIMIT}).pipe(
            map((result) => ({type: 'result' as const, result})),
          ),
        ),
      ),
      share(),
    )

    // The combined search results from both partial page and full list
    return merge(
      partialList$.pipe(
        map((result) => ({
          type: 'result' as const,
          result,
        })),
        // when the full list listener kicks off, we want to stop the partial list listener
        takeUntil(fullList$),
      ),
      fullList$,
    ).pipe(
      catchWithCount((lastError, retryCount, caught$) => {
        const error = safeError(lastError)
        const isOnline = window.navigator.onLine
        const canRetry = isOnline && isRetriableError(lastError)
        const autoRetry = retryCount < 10
        const retries = merge(
          isOnline ? onRetry$ : fromEvent(window, 'online'),
          isOnline && autoRetry ? timer(retryCount * 1_000) : NEVER,
        ).pipe(
          take(1),
          switchMap(() =>
            merge(
              of({
                type: 'error' as const,
                error,
                retrying: true,
                autoRetry,
                canRetry,
                retryCount,
              }),
              caught$,
            ),
          ),
        )
        return concat(
          of({
            type: 'error' as const,
            error,
            retrying: false,
            autoRetry,
            canRetry,
            retryCount,
          }),
          retries,
        )
      }),
      scan((prev, event) => {
        if (event.type === 'error') {
          return {
            ...prev,
            error: event.error,
            retryCount: event.retryCount,
            isRetrying: event.retrying,
            autoRetry: event.autoRetry,
            canRetry: event.canRetry,
          }
        }
        if (event.type === 'result') {
          return {
            ...prev,
            error: null,
            isRetrying: false,
            fromCache: event.result.fromCache,
            connected: event.result.connected,
            isLoading: false,
            items: removePublishedWithDrafts(event.result.documents),
            isLoadingFullList: false,
          }
        }
        if (event.type === 'loadFullList') {
          return {
            ...prev,
            error: null,
            isLoadingFullList: true,
          }
        }
        // @ts-expect-error - all cases should be covered
        throw new Error(`Unexpected event type: ${event.type}`)
      }, INITIAL_QUERY_STATE),
    )
  }, [
    client,
    sdkInstance,
    searchFilter,
    paramsProp,
    schema,
    perspective,
    variant,
    searchQuery,
    sortOrder,
    searchSortByRelevance,
    typeNameFromFilter,
    maxFieldDepth,
    partialIndexFieldPaths,
    searchStrategy,
    onFetchFullList$,
    onRetry$,
    telemetry,
  ])

  const {
    error,
    items,
    isLoading,
    fromCache,
    connected,
    canRetry,
    isLoadingFullList,
    isRetrying,
    autoRetry,
    retryCount,
  } = useObservable(queryResults$, INITIAL_QUERY_STATE)

  return {
    error,
    onRetry,
    isLoading,
    items,
    isRetrying,
    canRetry,
    retryCount,
    autoRetry,
    connected,
    fromCache,
    onLoadFullList,
    isLoadingFullList,
  }
}

// todo: candidate for re-use
const nonErrorThrownWarning = `[WARNING: This was thrown as a non-error. Only Error instances should be thrown]`
function safeError(thrown: unknown): Error {
  if (thrown instanceof Error) {
    return thrown
  }
  if (typeof thrown === 'object' && thrown !== null) {
    if ('message' in thrown && typeof thrown.message === 'string') {
      return new Error(`${thrown.message} ${nonErrorThrownWarning}`)
    }
    return new Error(`${String(thrown)} ${nonErrorThrownWarning}`)
  }
  return new Error(`${String(thrown)} ${nonErrorThrownWarning}`)
}
