import {type Path, type SanityDocument} from '@sanity/types'
import {type ReactNode} from 'react'

import {type DocumentEditorContextValue} from '../hooks/useDocumentEditor'
import {type DocumentEditorHost} from '../host'

/**
 * What the editor reads of the pane that shows the document. Structure's `DocumentPaneNode` is one.
 *
 * @internal
 */
export interface DocumentEditorPane {
  options: {
    id: string
    type: string
    template?: string
    templateParameters?: Record<string, unknown>
  }
  menuItemGroups?: DocumentEditorContextValue['menuItemGroups']
  title?: string
  views?: DocumentEditorContextValue['views']
}

/** @internal */
export interface DocumentEditorProviderProps {
  children?: ReactNode
  /** What the tool that renders the editor provides to it. */
  host: DocumentEditorHost
  index: number
  maximized?: boolean
  onFocusPath?: (path: Path) => void
  onSetMaximizedPane?: () => void
  pane: DocumentEditorPane
  paneKey: string
}

/** @internal */
export interface HistoryStoreProps {
  error: Error | null
  onOlderRevision: boolean
  revisionId: string | null
  revisionDocument: SanityDocument | null
  sinceDocument: SanityDocument | null
  ready: boolean
  /**
   * Whether this timeline is fully loaded and completely empty (true for new documents)
   */
  isPristine: boolean
  /**
   * The id of the _rev of the last non-deleted document.
   */
  lastNonDeletedRevId: string | null
}
