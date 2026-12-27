import {useMemo} from 'react'
import {useSyncObservable} from 'react-rx'

import {useDocumentStore} from '../store/datastores'
import {type DocumentPairPermissionsListener} from '../store/document/types'
import {type ValidationStatus} from '../validation'

// The validation stream has not emitted yet. `isValidating: false` with no markers would read as a
// finished, valid result to a consumer that does not also check `revision`.
const INITIAL: ValidationStatus = {validation: [], isValidating: true}

/**
 * @hidden
 * @internal */
export function useValidationStatus(
  validationTargetId: string,
  docTypeName: string,
  options?: {
    /**
     * `global`, the default, follows the document through the document preview store's shared
     * global listener, so it opens no listener of its own. Changes are validated only once the
     * server has them, which suits places where nobody edits the document, like a list or a board
     * of documents.
     *
     * `document` checks out the document pair, which opens a listener for every document
     * validated, and validates edits as soon as the pair's listener reports them. Use it only
     * where the document pair is checked out already, like the document pane.
     */
    listener?: DocumentPairPermissionsListener
  },
): ValidationStatus

/**
 * @hidden
 * @internal
 * @deprecated `requirePublishedReferences` is ignored: whether references must be published is
 * decided by `validationTargetId`. Leave it out, or pass `{listener}` options instead.
 */
export function useValidationStatus(
  validationTargetId: string,
  docTypeName: string,
  requirePublishedReferences?: boolean,
): ValidationStatus

/** @internal */
export function useValidationStatus(
  validationTargetId: string,
  docTypeName: string,
  options?: {listener?: DocumentPairPermissionsListener} | boolean,
): ValidationStatus {
  const documentStore = useDocumentStore()
  const listener = typeof options === 'object' ? (options.listener ?? 'global') : 'global'

  const observable = useMemo(
    () => documentStore.pair.validation(validationTargetId, docTypeName, false, {listener}),
    [docTypeName, documentStore.pair, listener, validationTargetId],
  )

  // Kept synchronous: consumers use this as a write-side gate, not just for
  // display. PublishAction enables publish from `hasValidationErrors` and
  // fires `doPublish()` once `isValidating` is false and `revision` matches
  // the live edit revision — and reference-driven revalidation re-runs
  // validation without changing the document revision, so a deferred (stale
  // but revision-matching) "valid" snapshot could publish before live errors
  // catch up. Identity-coherent deferral cannot help there: the observable
  // identity is stable while the pane is mounted; only the value lags.
  // Proof: hooks/__tests__/useValidationStatus.test.tsx.
  return useSyncObservable(observable, INITIAL)
}
