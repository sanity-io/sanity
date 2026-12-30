import {type ContextType, use} from 'react'
import {DocumentPaneContext} from 'sanity/_singletons'

/**
 * The state of the document being edited. It is the value of the document pane context, which
 * Structure's `useDocumentPane()` reads too, so both hooks see the same document.
 *
 * @internal
 */
export type DocumentEditorContextValue = NonNullable<ContextType<typeof DocumentPaneContext>>

/**
 * @internal
 */
export function useDocumentEditor(): DocumentEditorContextValue {
  const documentEditor = use(DocumentPaneContext)

  if (!documentEditor) {
    throw new Error('DocumentEditor: missing context value')
  }

  return documentEditor
}
