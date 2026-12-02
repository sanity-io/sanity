/**
 * Private internals of `sanity` that `sanity/structure` needs: the Structure Builder helpers,
 * the document and list panes, and the hooks that read them.
 *
 * Import this entry only from code that is loaded lazily itself (a tool, an input, a document
 * component), so the studio's initial load is not slowed down. The `first-load` and
 * `shell-load` tests in the `@repo/test-exports` workspace check built studios for a static
 * import of it.
 *
 * Every export can change or disappear in any release, including patch releases, without notice,
 * without a deprecation period and without being mentioned in the changelog. The contract of
 * `sanity/_dangerously_use_private_internals_that_do_not_follow_semver` applies here too.
 */

export {type ConfirmDeleteDialogProps} from '../../structure/components/confirmDeleteDialog/ConfirmDeleteDialog'
export {Pane} from '../../structure/components/pane/Pane'
export {DocumentInspectorHeader} from '../../structure/panes/document/documentInspector/DocumentInspectorHeader'
export {useDocumentPane} from '../../structure/panes/document/useDocumentPane'
export {type DocumentListPaneProps} from '../../structure/panes/documentList'
export {
  ConfirmDeleteDialog,
  DocumentListPane,
  DocumentPane,
  DocumentPaneProvider,
} from '../../structure/publicLazy'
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
  type SortMenuItem,
} from '../../structure/structureBuilder/MenuItem'
export {maybeSerializeMenuItemGroup} from '../../structure/structureBuilder/MenuItemGroup'
export {HELP_URL, SerializeError} from '../../structure/structureBuilder/SerializeError'
export {type Builder} from '../../structure/structureBuilder/StructureNodes'
export {component, form} from '../../structure/structureBuilder/views'
export {maybeSerializeView} from '../../structure/structureBuilder/views/View'
export {
  StructureToolProvider,
  type StructureToolProviderProps,
} from '../../structure/StructureToolProvider'
export {
  type DocumentPaneNode,
  type StructureToolContextValue,
  type StructureToolFeatures,
  type StructureToolPaneActionHandler,
} from '../../structure/types'
export {useStructureTool} from '../../structure/useStructureTool'
