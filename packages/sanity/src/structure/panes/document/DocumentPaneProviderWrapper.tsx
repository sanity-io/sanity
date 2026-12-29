import {memo} from 'react'

import {getPublishedId} from '../../../core/util/draftUtils'
import {
  DocumentEditorRoot,
  type DocumentEditorRootReferenceInputOptions,
} from '../../../document-editor/DocumentEditorRoot'
import {useStructureDocumentEditorHost} from './structureDocumentEditorHost'
import {type DocumentPaneProviderProps} from './types'

/**
 * The document editor's root, with the host Structure provides to it.
 *
 * @internal
 */
export function StructureDocumentEditorRoot(
  props: DocumentPaneProviderProps & {
    referenceInputOptions?: DocumentEditorRootReferenceInputOptions
  },
) {
  const {
    children,
    index,
    maximized,
    onFocusPath,
    onSetMaximizedPane,
    pane,
    paneKey,
    referenceInputOptions,
  } = props
  const host = useStructureDocumentEditorHost(getPublishedId(pane.options.id))

  return (
    <DocumentEditorRoot
      host={host}
      index={index}
      maximized={maximized}
      onFocusPath={onFocusPath}
      onSetMaximizedPane={onSetMaximizedPane}
      pane={pane}
      paneKey={paneKey}
      referenceInputOptions={referenceInputOptions}
    >
      {children}
    </DocumentEditorRoot>
  )
}

/**
 * @hidden
 * @internal
 */
export const DocumentPaneProviderWrapper = memo(function DocumentPaneProviderWrapper(
  props: DocumentPaneProviderProps,
) {
  return <StructureDocumentEditorRoot {...props} />
})
