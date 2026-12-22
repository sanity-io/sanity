import {useMemo} from 'react'

import {type DocumentEditorHost} from '../../../document-editor/host'
import {PaneContextMenuButton} from '../../components/pane/PaneContextMenuButton'
import {PaneFooter} from '../../components/pane/PaneFooter'
import {PaneHeader} from '../../components/pane/PaneHeader'
import {PaneHeaderActionButton} from '../../components/pane/PaneHeaderActionButton'
import {PaneItemPreview} from '../../components/paneItem/PaneItemPreview'
import {useResolvedPanesList} from '../../structureResolvers/useResolvedPanesList'
import {useStructureTool} from '../../useStructureTool'
import {DocumentHeaderBreadcrumb} from './documentPanel/header/DocumentHeaderBreadcrumb'

function MaximizedPaneTitle({currentPaneIndex}: {currentPaneIndex: number}) {
  const {paneDataItems} = useResolvedPanesList()

  return (
    <DocumentHeaderBreadcrumb paneDataItems={paneDataItems} currentPaneIndex={currentPaneIndex} />
  )
}

const STRUCTURE_HOST_COMPONENTS: DocumentEditorHost['components'] = {
  DocumentPreview: PaneItemPreview,
  MaximizedPaneTitle,
  PaneContextMenuButton,
  PaneFooter,
  PaneHeader,
  PaneHeaderActionButton,
}

/**
 * What Structure provides to the document editor: its features, its pane shell and which pane is
 * maximized.
 *
 * @internal
 */
export function createStructureDocumentEditorHost(
  state: Omit<DocumentEditorHost, 'components'>,
): DocumentEditorHost {
  return {...state, components: STRUCTURE_HOST_COMPONENTS}
}

/** @internal */
export function useStructureDocumentEditorHost(documentId: string): DocumentEditorHost {
  const {features} = useStructureTool()
  const {maximizedPane, paneDataItems} = useResolvedPanesList()
  const hasMaximizedPane = paneDataItems.some((paneData) => paneData.maximized)
  const isMaximizedPane = Boolean(
    maximizedPane?.pane &&
    typeof maximizedPane.pane === 'object' &&
    maximizedPane.pane.type === 'document' &&
    maximizedPane.pane.options.id === documentId,
  )

  return useMemo(
    () => createStructureDocumentEditorHost({features, hasMaximizedPane, isMaximizedPane}),
    [features, hasMaximizedPane, isMaximizedPane],
  )
}
