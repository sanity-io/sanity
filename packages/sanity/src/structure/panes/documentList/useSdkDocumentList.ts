import {type ClientPerspective, type SanityClient} from '@sanity/client'
import {useDocuments} from '@sanity/sdk-react'
import {useCallback, useMemo} from 'react'

import {DEFAULT_ORDERING, FULL_LIST_LIMIT, PARTIAL_PAGE_LIMIT} from './constants'
import {type DocumentListPaneItem, type SortOrder} from './types'

/**
 * PROTOTYPE. Same options as `useDocumentList`, so the pane can swap one for the other.
 * Options marked "ignored" have no equivalent in `useDocuments`.
 */
interface UseSdkDocumentListOpts {
  /** Ignored: the SDK instance owns its client, and its API version is fixed. */
  client: SanityClient
  filter: string
  perspective?: ClientPerspective
  /** Ignored: the SDK query store has no `variant` option. */
  variant?: string
  params: Record<string, unknown>
  searchQuery: string | null
  sortOrder?: SortOrder
  /** Ignored: SDK search has no relevance scoring. */
  searchSortByRelevance?: boolean
}

interface UseSdkDocumentListValue {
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
  onRetry: () => void
  onLoadFullList: () => void
}

const noop = () => {}

/**
 * PROTOTYPE. Backs the document list with `useDocuments` from `@sanity/sdk-react`, using the SDK
 * instance `WorkspaceLoader` mounts. `useDocuments` suspends until the first result, so the caller
 * must render under a `Suspense` boundary. Query errors throw to the nearest error boundary.
 *
 * @internal
 */
export function useSdkDocumentList(opts: UseSdkDocumentListOpts): UseSdkDocumentListValue {
  const {filter, params, perspective, searchQuery, sortOrder} = opts

  // `useDocuments` takes `field` and `direction` only. `mapWith` (lower(), dateTime()) and
  // `nulls` are dropped.
  const orderings = useMemo(
    () =>
      (sortOrder || DEFAULT_ORDERING).by.map(({field, direction}) => ({
        field,
        direction,
      })),
    [sortOrder],
  )

  const {data, isPending, hasMore, loadMore} = useDocuments({
    filter,
    params,
    perspective,
    search: searchQuery || undefined,
    orderings,
    batchSize: PARTIAL_PAGE_LIMIT,
  })

  const items = useMemo(
    () =>
      data.map(
        (handle): DocumentListPaneItem => ({
          _id: handle.documentId,
          _type: handle.documentType,
          // No consumer outside the list reads these.
          hasDraft: false,
          hasPublished: false,
        }),
      ),
    [data],
  )

  // Studio loads 100, then jumps to 2000 on scroll. `loadMore` adds one batch per call.
  const onLoadFullList = useCallback(() => {
    if (hasMore && items.length < FULL_LIST_LIMIT) loadMore()
  }, [hasMore, items.length, loadMore])

  return {
    items,
    isLoading: isPending,
    isLoadingFullList: false,
    // The SDK exposes no live connection state, error state or retry.
    connected: true,
    error: null,
    isRetrying: false,
    autoRetry: false,
    canRetry: false,
    retryCount: 0,
    fromCache: false,
    onRetry: noop,
    onLoadFullList,
  }
}
