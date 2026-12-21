import {type DocumentEditorContextValue} from './hooks/useDocumentEditor'

type DocumentEditorView = DocumentEditorContextValue['views'][number]

/** The view the document pane shows: the active one, else the first, else the form. */
export function getActiveView(
  views: DocumentEditorView[],
  activeViewId: string | null,
): DocumentEditorView | {type: 'form'; id?: undefined; options?: undefined} {
  return views.find((view) => view.id === activeViewId) || views[0] || {type: 'form'}
}
