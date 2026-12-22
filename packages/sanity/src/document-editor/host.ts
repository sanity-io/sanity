import {type SanityDocument, type SchemaType} from '@sanity/types'
import {type ComponentType, type ReactNode, type RefAttributes} from 'react'
import {type PaddingProps} from 'ui5'

import {type GeneralPreviewLayoutKey} from '../core/components/previews/types'
import {type DocumentPreviewStore} from '../core/preview/documentPreviewStore'
import {type DocumentPresence} from '../core/store/presence/types'
import {type _PaneMenuGroup, type _PaneMenuItem, type _PaneMenuNode} from './paneMenuNodes'

/**
 * The features of the tool that renders the editor, as Structure's `features` option sets them.
 *
 * @internal
 */
export interface DocumentEditorFeatures {
  backButton: boolean
  resizablePanes: boolean
  reviewChanges: boolean
  splitViews: boolean
}

/** @internal */
export interface DocumentEditorPaneHeaderProps extends RefAttributes<HTMLDivElement> {
  appendTitle?: ReactNode
  backButton?: ReactNode
  border?: boolean
  loading?: boolean
  tabIndex?: number
  tabs?: ReactNode
  title: ReactNode
}

/** @internal */
export interface DocumentEditorPaneFooterProps extends RefAttributes<HTMLDivElement> {
  children?: ReactNode
  padding?: PaddingProps['padding']
}

/** @internal */
export interface DocumentEditorDocumentPreviewProps {
  documentPreviewStore: DocumentPreviewStore
  icon: ComponentType | false
  layout: GeneralPreviewLayoutKey
  presence?: DocumentPresence[]
  /** No versions popover on hover, for rows that only link to the document. */
  quietVersionsStatus?: boolean
  schemaType: SchemaType
  value: SanityDocument | {_id: string; _type: string}
}

/**
 * What the tool that renders the editor provides to it, on the document pane context. The
 * editor owns this contract and Structure implements it, so the editor never imports Structure.
 *
 * @internal
 */
export interface DocumentEditorHost {
  features: DocumentEditorFeatures
  /** Whether some pane of the host is maximized. */
  hasMaximizedPane: boolean
  /** Whether the maximized pane is a document pane showing this document. */
  isMaximizedPane: boolean
  components: {
    /** The document preview of the incoming references list. */
    DocumentPreview: ComponentType<DocumentEditorDocumentPreviewProps>
    /** The header title shown while a pane is maximized, in place of the document title. */
    MaximizedPaneTitle: ComponentType<{currentPaneIndex: number}>
    PaneContextMenuButton: ComponentType<{nodes: _PaneMenuNode[]; actionsNodes?: ReactNode}>
    PaneFooter: ComponentType<DocumentEditorPaneFooterProps>
    PaneHeader: ComponentType<DocumentEditorPaneHeaderProps>
    PaneHeaderActionButton: ComponentType<{node: _PaneMenuItem | _PaneMenuGroup}>
  }
}
