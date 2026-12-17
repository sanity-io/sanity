/**
 * PROTOTYPE. Turns on the App SDK backed document list when
 * `localStorage['sanity:prototype:sdkDocumentList'] === '1'`. Read once at module load, so the
 * hook the pane calls never changes between renders. Reload the studio after changing it.
 */
export const SDK_DOCUMENT_LIST_ENABLED =
  typeof localStorage !== 'undefined' &&
  localStorage.getItem('sanity:prototype:sdkDocumentList') === '1'
