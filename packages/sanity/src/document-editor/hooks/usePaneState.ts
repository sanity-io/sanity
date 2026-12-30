import {use} from 'react'
import {PaneContext, PaneLayoutContext} from 'sanity/_singletons'

/** @internal */
export interface DocumentEditorPaneState {
  collapsed: boolean
  isLast: boolean
}

/** @internal */
export interface DocumentEditorPaneLayoutState {
  collapsed?: boolean
}

const EXPANDED_LAST_PANE: DocumentEditorPaneState = {collapsed: false, isLast: true}
const EXPANDED_LAYOUT: DocumentEditorPaneLayoutState = {collapsed: false}

/**
 * The state of the pane the editor renders in. The host's pane provides it below the document
 * pane provider, so it is not on the document pane context. A host without panes renders the
 * editor as an expanded, last pane.
 *
 * @internal
 */
export function usePaneState(): DocumentEditorPaneState {
  return use(PaneContext) ?? EXPANDED_LAST_PANE
}

/**
 * The state of the layout of the host's panes. A host without panes has an expanded layout.
 *
 * @internal
 */
export function usePaneLayoutState(): DocumentEditorPaneLayoutState {
  return use(PaneLayoutContext) ?? EXPANDED_LAYOUT
}
