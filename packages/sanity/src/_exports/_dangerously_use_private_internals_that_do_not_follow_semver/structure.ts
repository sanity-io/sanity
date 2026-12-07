/**
 * Private internals of `sanity/structure`, at the path Studio v7 exports them from, so one plugin
 * version can import them on v6 and v7. Each export re-exports the module that implements it on v6,
 * never a copy of it.
 *
 * Every export can change or disappear in any release, including patch releases, without notice,
 * without a deprecation period and without being mentioned in the changelog. The contract of
 * `sanity/_dangerously_use_private_internals_that_do_not_follow_semver` applies here too.
 */

export {ConfirmDeleteDialog} from '../../structure/components/confirmDeleteDialog'
export {Pane} from '../../structure/components/pane/Pane'
export {PaneContent} from '../../structure/components/pane/PaneContent'
export {DocumentInspectorHeader} from '../../structure/panes/document/documentInspector/DocumentInspectorHeader'
export {DocumentPane} from '../../structure/panes/document/DocumentPane'
export {DocumentPaneProviderWrapper as DocumentPaneProvider} from '../../structure/panes/document/DocumentPaneProviderWrapper'
export {useDocumentPane} from '../../structure/panes/document/useDocumentPane'
export {useDocumentTitle} from '../../structure/panes/document/useDocumentTitle'
export {usePaneOptions} from '../../structure/panes/document/usePaneOptions'
export {ORDER_BY_IDS_PARAM_FIELD} from '../../structure/panes/documentList/orderByIdsParam'
export {PaneContainer as DocumentListPane} from '../../structure/panes/documentList/PaneContainer'
export {createStructureBuilder} from '../../structure/structureBuilder/createStructureBuilder'
export {
  documentFromEditor,
  documentFromEditorWithInitialValue,
} from '../../structure/structureBuilder/Document'
export {getTypeNamesFromFilter} from '../../structure/structureBuilder/DocumentList'
export {isDocumentListItem} from '../../structure/structureBuilder/DocumentListItem'
export {shallowIntentChecker} from '../../structure/structureBuilder/GenericList'
export {
  defaultInitialValueTemplateItems,
  maybeSerializeInitialValueTemplateItem,
  menuItemsFromInitialValueTemplateItems,
} from '../../structure/structureBuilder/InitialValueTemplateItem'
export {DEFAULT_INTENT_HANDLER, defaultIntentChecker} from '../../structure/structureBuilder/Intent'
export {
  getOrderingMenuItem,
  getOrderingMenuItemsForSchemaType,
  maybeSerializeMenuItem,
} from '../../structure/structureBuilder/MenuItem'
export {maybeSerializeMenuItemGroup} from '../../structure/structureBuilder/MenuItemGroup'
export {HELP_URL, SerializeError} from '../../structure/structureBuilder/SerializeError'
export {component, form} from '../../structure/structureBuilder/views'
export {maybeSerializeView} from '../../structure/structureBuilder/views/View'
export {StructureToolProvider} from '../../structure/StructureToolProvider'
export {useStructureTool} from '../../structure/useStructureTool'
