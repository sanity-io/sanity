import {useDocumentTitle as useDocumentEditorTitle} from '../../../document-editor/hooks/useDocumentTitle'

/**
 * useDocumentTitle hook return type.
 * @hidden
 * @beta
 */
export interface UseDocumentTitle {
  error?: string
  title?: string
}

/**
 * React hook that returns the document title for the current document in the document pane.
 *
 * Declared here rather than re-exported, because the internals `structure` entry exports only
 * names declared under `src/structure`.
 *
 * @returns The document title or error. See {@link UseDocumentTitle}
 * @hidden
 * @beta
 */
export function useDocumentTitle(): UseDocumentTitle {
  return useDocumentEditorTitle()
}
