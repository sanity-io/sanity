export {type ConfirmDeleteDialogProps} from '../structure/components/confirmDeleteDialog/ConfirmDeleteDialog'
export {defineIncomingReferenceDecoration} from '../structure/components/incomingReferencesDecoration/defineIncomingReferenceDecoration'
export {isIncomingReferenceCreation} from '../structure/components/incomingReferencesDecoration/isIncomingReferenceCreation'
export {
  type IncomingReferenceAction,
  type IncomingReferencesOptions,
} from '../structure/components/incomingReferencesDecoration/types'
export {PaneLayout} from '../structure/components/pane/PaneLayout'
export {usePaneRouter} from '../structure/components/paneRouter/usePaneRouter'
export {structureLocaleNamespace} from '../structure/i18n'
export {type StructureLocaleResourceKeys} from '../structure/i18n/resources'
export {type UseDocumentTitle} from '../structure/panes/document/useDocumentTitle'
export {type DocumentListPaneProps} from '../structure/panes/documentList'
export {
  type ChildObservable,
  type ChildResolver,
  type ChildResolverOptions,
  type ItemChild,
} from '../structure/structureBuilder/ChildResolver'
export {
  type BuildableComponent,
  type Component,
  ComponentBuilder,
  type ComponentInput,
} from '../structure/structureBuilder/Component'
export {
  DocumentBuilder,
  type DocumentOptions,
  type PartialDocumentNode,
} from '../structure/structureBuilder/Document'
export {
  type DocumentList,
  DocumentListBuilder,
  type DocumentListInput,
  type DocumentListOptions,
  type PartialDocumentList,
} from '../structure/structureBuilder/DocumentList'
export {
  type DocumentListItem,
  DocumentListItemBuilder,
  type DocumentListItemInput,
  type PartialDocumentListItem,
} from '../structure/structureBuilder/DocumentListItem'
export {
  DocumentTypeListBuilder,
  type DocumentTypeListInput,
} from '../structure/structureBuilder/DocumentTypeList'
export {
  type BaseGenericList,
  type BuildableGenericList,
  type GenericList,
  GenericListBuilder,
  type GenericListInput,
  type ListDisplayOptions,
} from '../structure/structureBuilder/GenericList'
export {InitialValueTemplateItemBuilder} from '../structure/structureBuilder/InitialValueTemplateItem'
export {
  type Intent,
  type IntentChecker,
  type IntentParams,
} from '../structure/structureBuilder/Intent'
export {
  type BuildableList,
  type List,
  ListBuilder,
  type ListInput,
  type SingletonListBuilder,
} from '../structure/structureBuilder/List'
export {
  type ListItem,
  ListItemBuilder,
  type ListItemChild,
  type ListItemCount,
  type ListItemDisplayOptions,
  type ListItemInput,
  type ListItemSerializeOptions,
  type PartialListItem,
  type UnserializedListItem,
  type UnserializedListItemChild,
} from '../structure/structureBuilder/ListItem'
export {
  type KnownMenuItemParams,
  type MenuItem,
  type MenuItemActionType,
  MenuItemBuilder,
  type MenuItemParamsType,
  type PartialMenuItem,
  type MenuItem as StructureToolMenuItem,
  type SortMenuItem,
} from '../structure/structureBuilder/MenuItem'
export {type MenuItemGroup, MenuItemGroupBuilder} from '../structure/structureBuilder/MenuItemGroup'
export {
  type Child,
  type Collection,
  type CollectionBuilder,
  type Divider,
  type DocumentNode,
  type EditorNode,
  type Serializable,
  type SerializeOptions,
  type SerializePath,
  type StructureNode,
  type Builder,
} from '../structure/structureBuilder/StructureNodes'
export {
  type DefaultDocumentNodeContext,
  type DefaultDocumentNodeResolver,
  type StructureBuilder,
  type StructureContext,
  type UserComponent,
  type UserViewComponent,
  type View,
} from '../structure/structureBuilder/types'
export {
  type ComponentView,
  ComponentViewBuilder,
} from '../structure/structureBuilder/views/ComponentView'
export {type FormView, FormViewBuilder} from '../structure/structureBuilder/views/FormView'
export {
  type BaseView,
  GenericViewBuilder,
  type ViewBuilder,
} from '../structure/structureBuilder/views/View'
export {structureTool} from '../structure/structureTool'
export {type StructureToolProviderProps} from '../structure/StructureToolProvider'
export {
  type BaseResolvedPaneNode,
  type StructureResolver,
  type StructureToolOptions,
  type DocumentPaneNode,
  type StructureToolContextValue,
  type StructureToolFeatures,
  type StructureToolPaneActionHandler,
  type DocumentFieldMenuActionNode,
  type RouterPaneSiblingContext,
} from '../structure/types'

export {type EditReferenceOptions} from '../structure/components/paneRouter/types'
export {
  type BackLinkProps,
  type ChildLinkProps,
  type PaneRouterContextValue,
  type ParameterizedLinkProps,
  type ReferenceChildLinkProps,
} from '../structure/components/paneRouter/types'
export {
  type RouterPaneGroup,
  type RouterPanes,
  type RouterPaneSibling,
  type StructureResolverContext,
} from '../structure/types'
export {type DocumentPaneProviderProps} from '../structure/panes/document/types'
export {type StructureBuilderOptions} from '../structure/structureBuilder/createStructureBuilder'
export {
  type CustomComponentPaneNode,
  type DocumentListPaneNode,
  type ListPaneNode,
  type PaneListItem,
  type PaneListItemDivider,
  type PaneMenuItem,
  type PaneMenuItemGroup,
  type PaneNode,
  type PaneNodeResolver,
  type SerializablePaneNode,
  type UnresolvedPaneNode,
} from '../structure/types'
export {type StrictVersionLayeringOptions} from '@sanity/types'

// <tombstones>
// Generated by tombstones/generate.mjs from tombstones/manifest.json — do not edit by hand.
// Type-only: every symbol is `export declare` / `export type … = never`. Nothing here may
// emit runtime JavaScript. See AGENTS.md ("Export tombstones (v7)").
/**
 * @deprecated Moved to `sanity/router`. Import `{BaseIntentParams}` from `sanity/router` instead of `sanity/structure`.
 */
export type BaseIntentParams = never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/structure`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. Exports on that entry can change or disappear in any release, without notice.
 */
export declare const ConfirmDeleteDialog: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/structure`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. Exports on that entry can change or disappear in any release, without notice.
 */
export declare const DEFAULT_INTENT_HANDLER: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/structure`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. Exports on that entry can change or disappear in any release, without notice.
 */
export declare const DocumentInspectorHeader: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/structure`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. Exports on that entry can change or disappear in any release, without notice.
 */
export declare const DocumentListPane: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/structure`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. Exports on that entry can change or disappear in any release, without notice.
 */
export declare const DocumentPane: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/structure`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. Exports on that entry can change or disappear in any release, without notice.
 */
export declare const DocumentPaneProvider: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/structure`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. Exports on that entry can change or disappear in any release, without notice.
 */
export declare const HELP_URL: never
/**
 * @deprecated Moved to `sanity/router`. Import `{IntentJsonParams}` from `sanity/router` instead of `sanity/structure`.
 */
export type IntentJsonParams = never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/structure`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const ORDER_BY_IDS_PARAM_FIELD: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/structure`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const Pane: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/structure`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const PaneContent: never
/**
 * @deprecated Moved to `sanity/_singletons`. Import `{PaneRouterContext}` from `sanity/_singletons` instead of `sanity/structure`.
 */
export declare const PaneRouterContext: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/structure`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. Exports on that entry can change or disappear in any release, without notice.
 */
export declare const SerializeError: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/structure`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const StructureToolProvider: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/structure`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. Exports on that entry can change or disappear in any release, without notice.
 */
export declare const component: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/structure`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. Exports on that entry can change or disappear in any release, without notice.
 */
export declare const createStructureBuilder: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/structure`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. Exports on that entry can change or disappear in any release, without notice.
 */
export declare const defaultInitialValueTemplateItems: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/structure`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. Exports on that entry can change or disappear in any release, without notice.
 */
export declare const defaultIntentChecker: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/structure`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. Exports on that entry can change or disappear in any release, without notice.
 */
export declare const documentFromEditor: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/structure`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. Exports on that entry can change or disappear in any release, without notice.
 */
export declare const documentFromEditorWithInitialValue: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/structure`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. Exports on that entry can change or disappear in any release, without notice.
 */
export declare const form: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/structure`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. Exports on that entry can change or disappear in any release, without notice.
 */
export declare const getOrderingMenuItem: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/structure`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. Exports on that entry can change or disappear in any release, without notice.
 */
export declare const getOrderingMenuItemsForSchemaType: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/structure`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. Exports on that entry can change or disappear in any release, without notice.
 */
export declare const getTypeNamesFromFilter: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/structure`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. Exports on that entry can change or disappear in any release, without notice.
 */
export declare const isDocumentListItem: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/structure`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. Exports on that entry can change or disappear in any release, without notice.
 */
export declare const maybeSerializeInitialValueTemplateItem: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/structure`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. Exports on that entry can change or disappear in any release, without notice.
 */
export declare const maybeSerializeMenuItem: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/structure`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. Exports on that entry can change or disappear in any release, without notice.
 */
export declare const maybeSerializeMenuItemGroup: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/structure`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. Exports on that entry can change or disappear in any release, without notice.
 */
export declare const maybeSerializeView: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/structure`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. Exports on that entry can change or disappear in any release, without notice.
 */
export declare const menuItemsFromInitialValueTemplateItems: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/structure`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. Exports on that entry can change or disappear in any release, without notice.
 */
export declare const shallowIntentChecker: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/structure`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. Exports on that entry can change or disappear in any release, without notice.
 */
export declare const useDocumentPane: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/structure`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const useDocumentTitle: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/structure`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const usePaneOptions: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/structure`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const useStructureTool: never
// </tombstones>
