import {type ContextType, use} from 'react'
import {DocumentPaneInfoContext} from 'sanity/_singletons'

/**
 * The stable part of the document pane context, which changes less often than the full value.
 * Structure's `useDocumentPaneInfo()` reads the same context.
 *
 * @internal
 */
export type DocumentEditorInfoContextValue = NonNullable<
  ContextType<typeof DocumentPaneInfoContext>
>

/** @internal */
export function useDocumentEditorInfo(): DocumentEditorInfoContextValue {
  const documentEditorInfo = use(DocumentPaneInfoContext)

  if (!documentEditorInfo) {
    throw new Error('DocumentEditor: missing info context value')
  }

  return documentEditorInfo
}
