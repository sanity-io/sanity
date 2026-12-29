import {type DocumentEditorHost} from '../../../../document-editor/host'
import {createStructureDocumentEditorHost} from '../structureDocumentEditorHost'

/** The host Structure provides, with its default features and no maximized pane. */
export function mockDocumentEditorHost(
  overrides: Partial<Omit<DocumentEditorHost, 'components'>> = {},
): DocumentEditorHost {
  return createStructureDocumentEditorHost({
    features: {
      backButton: false,
      resizablePanes: true,
      reviewChanges: true,
      splitPanes: false,
      splitViews: true,
    },
    hasMaximizedPane: false,
    isMaximizedPane: false,
    ...overrides,
  })
}
