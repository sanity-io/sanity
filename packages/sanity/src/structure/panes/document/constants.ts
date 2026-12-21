import {type PaneMenuItemGroup} from '../../types'

export const DOCUMENT_PANEL_MIN_WIDTH = 320
export const DOCUMENT_PANEL_INITIAL_MIN_WIDTH = 600

export {EMPTY_PARAMS} from '../../../document-editor/constants'

export const DEFAULT_MENU_ITEM_GROUPS: PaneMenuItemGroup[] = [{id: 'inspectors'}, {id: 'links'}]

export {
  DOCUMENT_GROUP_INSPECTOR_NAME,
  HISTORY_INSPECTOR_NAME,
  INCOMING_REFERENCES_INSPECTOR_NAME,
  INSPECT_INSPECTOR_NAME,
  VALIDATION_INSPECTOR_NAME,
} from '../../../document-editor/constants'

export {CREATE_VARIANT_PARAM} from '../../../document-editor/constants'

export {
  type ChangesInspectorTab,
  DOCUMENT_INSPECTOR_MAX_WIDTH,
  DOCUMENT_INSPECTOR_MIN_WIDTH,
  INSPECT_ACTION_PREFIX,
  resolveChangesInspectorTab,
  TIMELINE_LIST_WRAPPER_ID,
  TIMELINE_MENU_PORTAL,
} from '../../../document-editor/constants'
