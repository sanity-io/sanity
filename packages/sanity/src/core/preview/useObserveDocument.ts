import {type SanityDocument} from '@sanity/types'
import {useMemo} from 'react'
import {useSyncObservable} from 'react-rx'
import {of} from 'rxjs'
import {catchError, map} from 'rxjs/operators'

import {useDocumentPreviewStore} from '../store/datastores'

const INITIAL_STATE = {loading: true, document: null, error: null}

/**
 * @hidden
 * @internal
 *
 * Observes a document by its ID and returns the document and loading state
 * it will listen to the document changes.
 */
export function useUnstableObserveDocument<T extends SanityDocument>(
  documentId: string,
): {
  document: T | null
  loading: boolean
  error: unknown
} {
  const documentPreviewStore = useDocumentPreviewStore()
  const observable = useMemo(
    () =>
      documentPreviewStore.observeDocument(documentId).pipe(
        map((document) => ({
          loading: false,
          document: (document ?? null) as T | null,
          error: null,
        })),
        // react-rx rethrows source errors during render, so catch and surface them.
        catchError((error) => {
          console.error(`Failed to observe document ${documentId}:`, error)
          return of({loading: false, document: null, error})
        }),
      ),
    [documentId, documentPreviewStore],
  )
  // Kept synchronous: the observable is keyed to the live `documentId`, so a
  // deferred snapshot could briefly hand callers the previous document with
  // `loading: false` under the new id.
  return useSyncObservable(observable, INITIAL_STATE)
}
