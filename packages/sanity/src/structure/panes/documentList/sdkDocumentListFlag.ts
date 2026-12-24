/**
 * PROTOTYPE. Turns on the App SDK backed document list when
 * `localStorage['sanity:prototype:sdkDocumentList'] === '1'`. Read once at module load, so the
 * hook the pane calls never changes between renders. Reload the studio after changing it.
 */
const SDK_DOCUMENT_LIST_FLAG =
  typeof localStorage === 'undefined'
    ? null
    : localStorage.getItem('sanity:prototype:sdkDocumentList')

/** Path B: the list and rows come from `useDocuments` / `useDocumentPreview`. */
export const SDK_DOCUMENT_LIST_ENABLED = SDK_DOCUMENT_LIST_FLAG === '1'

/**
 * Path A, set with `'store'`: Studio builds the list query as today, and the SDK query store
 * fetches it and keeps it live.
 */
export const SDK_DOCUMENT_LIST_STORE_ENABLED = SDK_DOCUMENT_LIST_FLAG === 'store'
