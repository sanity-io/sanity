import {type DocumentEditorPaneRouterValue} from './hooks/usePaneRouter'
import {type PaneMenuItemGroup} from './paneMenuNodes'

/**
 * Document pane param that asks for a variant to be created, as `createVariant=<variant id>`, set
 * next to `inspect=<DOCUMENT_GROUP_INSPECTOR_NAME>`. The pane opens in that variant and the current
 * release, where the variant has no version yet.
 *
 * - The document list's versions flyout writes it when the picked variant has no version in the
 *   release in view.
 * - The document inventory reads it: it opens the Create variant form pre-filled (Variant = the param,
 *   Add to = the current release, Start from = the nearest version) with focus on Create. Creating
 *   or cancelling removes the param, replacing the history entry.
 * - The form view reads it: while it is set, focus belongs to the form's Create button.
 * - The variant banner reads it: while it is set and the document inventory is open, the banner
 *   keeps its sentence but drops its Create action, and points to the form instead.
 *
 * Without the param, all four behave as before.
 */
export const CREATE_VARIANT_PARAM = 'createVariant'

/** The name of the portal element that the document panel provides to dialogs of its actions. */
export const DOCUMENT_PANEL_PORTAL_ELEMENT = 'documentPanelPortalElement'

// inspectors
export const HISTORY_INSPECTOR_NAME = 'sanity/structure/history'
export const VALIDATION_INSPECTOR_NAME = 'sanity/structure/validation'
export const INCOMING_REFERENCES_INSPECTOR_NAME = 'sanity/structure/incoming-references'
export const DOCUMENT_GROUP_INSPECTOR_NAME = 'sanity/structure/document-group'
export const INSPECT_INSPECTOR_NAME = 'sanity/structure/inspect'

export const EMPTY_PARAMS: NonNullable<DocumentEditorPaneRouterValue['params']> = {}

export const DEFAULT_MENU_ITEM_GROUPS: PaneMenuItemGroup[] = [{id: 'inspectors'}, {id: 'links'}]

export const DOCUMENT_PANEL_MIN_WIDTH = 320
export const DOCUMENT_PANEL_INITIAL_MIN_WIDTH = 600

export const DOCUMENT_INSPECTOR_MIN_WIDTH = 320
export const DOCUMENT_INSPECTOR_MAX_WIDTH = 540

export const INSPECT_ACTION_PREFIX = 'inspect:'

// timeline
export const TIMELINE_LIST_WRAPPER_ID = 'timeline-list-wrapper'
export const TIMELINE_MENU_PORTAL = 'timeline-menu'

// history / review changes inspector tabs
const CHANGES_INSPECTOR_TABS = ['history', 'review'] as const

export type ChangesInspectorTab = (typeof CHANGES_INSPECTOR_TABS)[number]

export function resolveChangesInspectorTab(tab: string | undefined): ChangesInspectorTab {
  return CHANGES_INSPECTOR_TABS.find((candidate) => candidate === tab) ?? CHANGES_INSPECTOR_TABS[0]
}
