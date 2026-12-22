import {type ContextType, use} from 'react'
import {PaneRouterContext} from 'sanity/_singletons'

/**
 * The router of the pane the editor renders in. Structure's `usePaneRouter()` reads the same
 * context. A host without panes gets the context's default value.
 *
 * @internal
 */
export type DocumentEditorPaneRouterValue = ContextType<typeof PaneRouterContext>

/** @internal */
export function usePaneRouter(): DocumentEditorPaneRouterValue {
  return use(PaneRouterContext)
}
