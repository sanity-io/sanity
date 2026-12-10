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
export {
  type DocumentPaneSlots,
  type DocumentPaneSlotsArgs,
  DocumentPaneSlotsProvider,
  type ResolveDocumentPaneSlots,
} from '../structure/panes/document/documentPanel/DocumentPaneSlots'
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
export {
  DOCUMENT_LIST_SECTION_TYPE,
  type DocumentListArrange,
  type DocumentListArrangement,
  DocumentListArrangeProvider,
  type DocumentListItemOverride,
  type DocumentListItemOverrideArgs,
  DocumentListItemOverrideProvider,
  type DocumentListPaneItem,
} from '../structure/components/paneItem/DocumentListItemOverride'
export {type StrictVersionLayeringOptions} from '@sanity/types'

// <tombstones>
// Generated by tombstones/generate.mjs from tombstones/manifest.json — do not edit by hand.
// Type-only: values are `export declare const X: Tombstone<…>` (`never` for the few generate.mjs
// names) and types are `export type X = Tombstone<…> & {}`, so a use fails type checking with the
// message. Nothing here may emit runtime JavaScript. See AGENTS.md ("Export tombstones (v7)").
declare const TOMBSTONE: unique symbol
type Tombstone<Message extends string> = {readonly [TOMBSTONE]: Message}
/**
 * @deprecated Moved to `sanity/router`. Import `{BaseIntentParams}` from `sanity/router` instead of `sanity/structure`.
 */
export type BaseIntentParams =
  Tombstone<'`BaseIntentParams` moved from `sanity/structure` to `sanity/router`.'> & {}
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/structure`. To migrate, keep the built-in delete action in `document.actions`, which opens this dialog. You cannot render the dialog in your own UI. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. Exports on that entry can change or disappear in any release, without notice.
 */
export declare const ConfirmDeleteDialog: Tombstone<'`ConfirmDeleteDialog` moved from `sanity/structure` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/structure`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/structure`. To migrate, read `identity` on the checker returned by `getCanHandleIntent` on `S.documentTypeList`, inside a structure resolver. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. Exports on that entry can change or disappear in any release, without notice.
 */
export declare const DEFAULT_INTENT_HANDLER: Tombstone<'`DEFAULT_INTENT_HANDLER` moved from `sanity/structure` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/structure`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/structure`. To migrate, build the header with `Card`, `Flex`, `Text`, and `Button` from `@sanity/ui` and `CloseIcon` from `@sanity/icons`, wired to the inspector's `onClose`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. Exports on that entry can change or disappear in any release, without notice.
 */
export declare const DocumentInspectorHeader: Tombstone<'`DocumentInspectorHeader` moved from `sanity/structure` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/structure`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/structure`. To migrate, use `S.documentList` or `S.documentTypeList` in the structure builder. Outside auto-updating Studios, `useDocuments` from `@sanity/sdk-react` returns document handles. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. Exports on that entry can change or disappear in any release, without notice.
 */
export declare const DocumentListPane: Tombstone<'`DocumentListPane` moved from `sanity/structure` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/structure`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/structure`. To migrate, use `S.document` with a document ID and schema type in the structure builder, or link to the document with `useIntentLink` from `sanity/router`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. Exports on that entry can change or disappear in any release, without notice.
 */
export declare const DocumentPane: Tombstone<'`DocumentPane` moved from `sanity/structure` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/structure`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/structure`. To migrate, add a view with `S.view.component` to `S.document`, and the structure tool mounts the provider for it. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. Exports on that entry can change or disappear in any release, without notice.
 */
export declare const DocumentPaneProvider: Tombstone<'`DocumentPaneProvider` moved from `sanity/structure` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/structure`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/structure`. To migrate, catch the error from a structure builder's `serialize` and compare its `helpId` with the string you expect. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. Exports on that entry can change or disappear in any release, without notice.
 */
export declare const HELP_URL: Tombstone<'`HELP_URL` moved from `sanity/structure` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/structure`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/router`. Import `{IntentJsonParams}` from `sanity/router` instead of `sanity/structure`.
 */
export type IntentJsonParams =
  Tombstone<'`IntentJsonParams` moved from `sanity/structure` to `sanity/router`.'> & {}
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/structure`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const ORDER_BY_IDS_PARAM_FIELD: Tombstone<'`ORDER_BY_IDS_PARAM_FIELD` moved from `sanity/structure` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/structure`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/structure`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const Pane: Tombstone<'`Pane` moved from `sanity/structure` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/structure`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/structure`. To migrate, use a `Card` from `@sanity/ui` with `overflow` set to `auto`. Studio's pane styling and scroll-into-view are lost. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const PaneContent: Tombstone<'`PaneContent` moved from `sanity/structure` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/structure`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_singletons`. To migrate, read it with the beta `usePaneRouter` from `sanity/structure`. You cannot provide the context. Import `{PaneRouterContext}` from `sanity/_singletons` instead of `sanity/structure`.
 */
export declare const PaneRouterContext: Tombstone<'`PaneRouterContext` moved from `sanity/structure` to `sanity/_singletons`.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/structure`. To migrate, catch errors from a structure builder's `serialize` and check that `error.name` is `SerializeError`. There is no class for `instanceof` checks. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. Exports on that entry can change or disappear in any release, without notice.
 */
export declare const SerializeError: Tombstone<'`SerializeError` moved from `sanity/structure` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/structure`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/structure`. To migrate, configure `structureTool` from `sanity/structure`, which mounts the provider. You cannot wrap your own components with it. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const StructureToolProvider: Tombstone<'`StructureToolProvider` moved from `sanity/structure` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/structure`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/structure`. To migrate, call `S.view.component` in a structure resolver, or use `ComponentViewBuilder` from `sanity/structure`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. Exports on that entry can change or disappear in any release, without notice.
 */
export declare const component: Tombstone<'`component` moved from `sanity/structure` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/structure`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/structure`. To migrate, use the `S` that `structureTool` passes to your `structure` and `defaultDocumentNode` resolvers. You cannot create one outside them. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. Exports on that entry can change or disappear in any release, without notice.
 */
export declare const createStructureBuilder: Tombstone<'`createStructureBuilder` moved from `sanity/structure` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/structure`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/structure`. To migrate, call `S.defaultInitialValueTemplateItems` in a structure resolver. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. Exports on that entry can change or disappear in any release, without notice.
 */
export declare const defaultInitialValueTemplateItems: Tombstone<'`defaultInitialValueTemplateItems` moved from `sanity/structure` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/structure`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/structure`. To migrate, leave `canHandleIntent` unset on `S.documentTypeList`, which defaults to this checker. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. Exports on that entry can change or disappear in any release, without notice.
 */
export declare const defaultIntentChecker: Tombstone<'`defaultIntentChecker` moved from `sanity/structure` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/structure`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/structure`. To migrate, call `S.editor` in a structure resolver. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. Exports on that entry can change or disappear in any release, without notice.
 */
export declare const documentFromEditor: Tombstone<'`documentFromEditor` moved from `sanity/structure` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/structure`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/structure`. To migrate, call `S.documentWithInitialValueTemplate` in a structure resolver. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. Exports on that entry can change or disappear in any release, without notice.
 */
export declare const documentFromEditorWithInitialValue: Tombstone<'`documentFromEditorWithInitialValue` moved from `sanity/structure` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/structure`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/structure`. To migrate, call `S.view.form` in a structure resolver, or use `FormViewBuilder` from `sanity/structure`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. Exports on that entry can change or disappear in any release, without notice.
 */
export declare const form: Tombstone<'`form` moved from `sanity/structure` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/structure`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/structure`. To migrate, call `S.orderingMenuItem` in a structure resolver. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. Exports on that entry can change or disappear in any release, without notice.
 */
export declare const getOrderingMenuItem: Tombstone<'`getOrderingMenuItem` moved from `sanity/structure` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/structure`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/structure`. To migrate, call `S.orderingMenuItemsForType` with the schema type's name. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. Exports on that entry can change or disappear in any release, without notice.
 */
export declare const getOrderingMenuItemsForSchemaType: Tombstone<'`getOrderingMenuItemsForSchemaType` moved from `sanity/structure` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/structure`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/structure`. To migrate, call `getSchemaType` on an `S.documentList` with your filter and params. It returns a name only when the filter matches a single type. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. Exports on that entry can change or disappear in any release, without notice.
 */
export declare const getTypeNamesFromFilter: Tombstone<'`getTypeNamesFromFilter` moved from `sanity/structure` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/structure`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/structure`. To migrate, write a type guard against the `DocumentListItem` type from `sanity/structure`, and check builders against `DocumentListItemBuilder`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. Exports on that entry can change or disappear in any release, without notice.
 */
export declare const isDocumentListItem: Tombstone<'`isDocumentListItem` moved from `sanity/structure` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/structure`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/structure`. To migrate, call `serialize` when the item is an instance of `InitialValueTemplateItemBuilder` from `sanity/structure`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. Exports on that entry can change or disappear in any release, without notice.
 */
export declare const maybeSerializeInitialValueTemplateItem: Tombstone<'`maybeSerializeInitialValueTemplateItem` moved from `sanity/structure` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/structure`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/structure`. To migrate, call `serialize` when the item is an instance of `MenuItemBuilder` from `sanity/structure`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. Exports on that entry can change or disappear in any release, without notice.
 */
export declare const maybeSerializeMenuItem: Tombstone<'`maybeSerializeMenuItem` moved from `sanity/structure` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/structure`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/structure`. To migrate, call `serialize` when the group is an instance of `MenuItemGroupBuilder` from `sanity/structure`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. Exports on that entry can change or disappear in any release, without notice.
 */
export declare const maybeSerializeMenuItemGroup: Tombstone<'`maybeSerializeMenuItemGroup` moved from `sanity/structure` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/structure`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/structure`. To migrate, call `serialize` when the view has one, typed with `View` and `GenericViewBuilder` from `sanity/structure`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. Exports on that entry can change or disappear in any release, without notice.
 */
export declare const maybeSerializeView: Tombstone<'`maybeSerializeView` moved from `sanity/structure` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/structure`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/structure`. To migrate, call `S.menuItemsFromInitialValueTemplateItems` in a structure resolver. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. Exports on that entry can change or disappear in any release, without notice.
 */
export declare const menuItemsFromInitialValueTemplateItems: Tombstone<'`menuItemsFromInitialValueTemplateItems` moved from `sanity/structure` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/structure`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/structure`. To migrate, leave `canHandleIntent` unset on `S.documentList`, which defaults to this checker. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. Exports on that entry can change or disappear in any release, without notice.
 */
export declare const shallowIntentChecker: Tombstone<'`shallowIntentChecker` moved from `sanity/structure` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/structure`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/structure`. To migrate, read `document`, `documentId`, and `schemaType` from the props of an `S.view.component` view. Pane callbacks and form state are lost. Outside auto-updating Studios, `useDocument` from `@sanity/sdk-react` also works. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. Exports on that entry can change or disappear in any release, without notice.
 */
export declare const useDocumentPane: Tombstone<'`useDocumentPane` moved from `sanity/structure` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/structure`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/structure`. To migrate, read `snapshot.title` from `observeForPreview` on the beta `useDocumentPreviewStore` from `sanity`. Outside auto-updating Studios, `useDocumentPreview` from `@sanity/sdk-react` also works. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const useDocumentTitle: Tombstone<'`useDocumentTitle` moved from `sanity/structure` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/structure`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/structure`. To migrate, find the template in the beta `useTemplates` from `sanity` and read its `schemaType` when the pane has no type. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const usePaneOptions: Tombstone<'`usePaneOptions` moved from `sanity/structure` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/structure`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/structure`. To migrate, read `S.context` in structure resolvers or call `useWorkspace` from `sanity` in components. The layout collapse state and features are lost. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const useStructureTool: Tombstone<'`useStructureTool` moved from `sanity/structure` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/structure`. Import from that entry only in lazily loaded code.'>
// </tombstones>
