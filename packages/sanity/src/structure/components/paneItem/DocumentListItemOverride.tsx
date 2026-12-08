import {type ComponentType, type ReactNode, use, useMemo} from 'react'
import {DocumentListArrangeContext, DocumentListItemOverrideContext} from 'sanity/_singletons'

import {type DocumentPresence} from '../../../core/store/presence/types'
import {type DocumentListPaneItem} from '../../panes/documentList/types'

export type {DocumentListPaneItem}

/**
 * What a host's row components are given about one document list row.
 *
 * @internal
 */
export interface DocumentListItemOverrideArgs {
  /** The published id of the document group. */
  documentId: string
  documentType: string
  presence?: DocumentPresence[]
  /** True while this row is the document open in the next pane, so a host can mark it. */
  selected: boolean
  /** The status area Studio draws on the right of the row: presence and the version dots. */
  defaultStatus: ReactNode
  /** What Studio shows when the row is hovered: the versions popover or flyout, or nothing. */
  defaultTooltip: ReactNode
}

/**
 * A host's components for parts of every document list row. A part left `undefined` keeps
 * Studio's own. Each component may render its `default...` prop to keep Studio's part.
 *
 * @internal
 */
export interface DocumentListItemOverride {
  /** Replaces the status area. */
  status?: ComponentType<DocumentListItemOverrideArgs>
  /** Replaces the hover content. `null` removes it from every row. */
  tooltip?: ComponentType<DocumentListItemOverrideArgs> | null
}

/**
 * Mount around a structure tool to replace parts of every document list row. Keep the value
 * stable: a new object re-renders every row.
 *
 * @internal
 */
export const DocumentListItemOverrideProvider = DocumentListItemOverrideContext.Provider

/** @internal */
export function useDocumentListItemOverride(): DocumentListItemOverride | null {
  return use(DocumentListItemOverrideContext)
}

/**
 * The `_type` of a section row a host adds to a document list. The list asks the host to draw it.
 *
 * @internal
 */
export const DOCUMENT_LIST_SECTION_TYPE = '__document-list-section'

/** @internal */
export interface DocumentListArrangement {
  /** The rows to show, in order: the list's own rows and any section rows. */
  items: DocumentListPaneItem[]
  /** Draws a section row. It is as tall as a document row. */
  renderSection: (item: DocumentListPaneItem) => ReactNode
}

/**
 * A host function that reorders a document list and may add section rows between documents.
 * Returning `undefined` leaves the list as the query returns it.
 *
 * @internal
 */
export type DocumentListArrange = (
  items: DocumentListPaneItem[],
) => DocumentListArrangement | undefined

/**
 * Mount around a structure tool to reorder document lists and add section rows.
 *
 * @internal
 */
export const DocumentListArrangeProvider = DocumentListArrangeContext.Provider

/** @internal */
export function useDocumentListArrange(
  items: DocumentListPaneItem[],
): DocumentListArrangement | undefined {
  const arrange = use(DocumentListArrangeContext)
  return useMemo(() => arrange?.(items), [arrange, items])
}
