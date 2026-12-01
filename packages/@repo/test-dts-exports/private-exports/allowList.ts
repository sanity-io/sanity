/**
 * Names that `sanity`, `sanity/router`, `sanity/structure`, `sanity/presentation` and
 * `sanity/i18n` may export even though their TSDoc carries `@internal` or `@hidden`. Every other
 * such export fails `test/private-exports.test.ts`: these entries are on the path of every studio's
 * first load, so what they export is kept to what consumers need.
 *
 * Every name needs a comment that says why it has to stay on the entry, either right above it or
 * opening its group (the names below it up to the next blank line). A name that is no longer
 * exported, or no longer tagged, fails the test until it is removed from here.
 *
 * "Imported by" names the Sanity packages (and `@sanity/vision`) found importing the name from the
 * entry, and counts the third-party plugins published on npm that do. "Part of the signature of"
 * names an export that stays on the entry and needs the name in its type. The groups at the end of
 * a list have no importer found in published packages, and give the reason they stay anyway.
 */
import {type AllowList} from './findPrivateExports'

export const PRIVATE_EXPORTS_ALLOW_LIST: AllowList = {
  'sanity': [
    // Imported by 1 published third-party plugin on npm.
    'ActionComponent',
    // Imported by 2 published third-party plugins on npm.
    'ActiveToolLayoutProps',
    // Part of the signature of `useAddonDataset`.
    'AddonDatasetContextValue',
    // Part of the signature of `DocumentPreviewStore` and `ObserveForPreviewFn`.
    'ApiConfig',
    // Imported by @sanity/assist.
    'ArrayFieldProps',
    // Part of the signature of `BaseItemProps`.
    'ArrayInputCopyEvent',
    // Imported by sanity-plugin-cloudinary.
    'ArrayInputFunctionsProps',
    // Part of the signature of `BaseItemProps`.
    'ArrayInputInsertEvent',
    // Part of the signature of `ArrayOfObjectsInputProps` and `ArrayOfPrimitivesInputProps`.
    'ArrayInputMoveItemEvent',
    // Part of the signature of `ArrayOfObjectsMember` and `ArrayOfPrimitivesMember`.
    'ArrayItemError',
    // Imported by 2 published third-party plugins on npm.
    'ArrayOfObjectsComponents',
    // Imported by sanity-plugin-cloudinary.
    'ArrayOfObjectsFunctions',
    // Imported by @sanity/assist, @sanity/personalization-plugin, sanity-plugin-hotspot-array and
    // sanity-plugin-internationalized-array.
    'ArrayOfObjectsInputProps',
    // Imported by sanity-plugin-internationalized-array.
    'ArrayOfObjectsItem',
    // Imported by @sanity/assist.
    'ArrayOfObjectsItemMember',
    // Imported by 2 published third-party plugins on npm.
    'ArrayOfObjectsMember',
    // Imported by 2 published third-party plugins on npm.
    'ArrayOfPrimitivesComponents',
    // Part of the signature of `ArrayOfPrimitivesInputProps`.
    'ArrayOfPrimitivesElementType',
    // Part of the signature of `ArrayOfPrimitivesComponents`.
    'ArrayOfPrimitivesFieldProps',
    // Imported by 2 published third-party plugins on npm.
    'ArrayOfPrimitivesFunctions',
    // Imported by 1 published third-party plugin on npm.
    'ArrayOfPrimitivesInput',
    // Imported by sanity-plugin-workflow.
    'ArrayOfPrimitivesInputProps',
    // Part of the signature of `ArrayOfPrimitivesMember`.
    'ArrayOfPrimitivesItemMember',
    // Part of the signature of `ArrayOfPrimitivesFormNode`.
    'ArrayOfPrimitivesMember',
    // Imported by 1 published third-party plugin on npm.
    'ArraySchemaTypeOf',
    // Part of the signature of `SanityFormConfig`.
    'AssetSourceResolver',
    // Part of the signature of `DocumentPluginOptions`.
    'AsyncComposableOption',
    // Part of the signature of `AuthStore`.
    'AuthState',
    // Part of the signature of `Source`.
    'AuthStore',
    // Part of the signature of `GroupableActionDescription`.
    'BaseActionDescription',
    // Part of the signature of `ArrayFieldProps` and `ArrayOfPrimitivesFieldProps`.
    'BaseFieldProps',
    // Imported by 2 published third-party plugins on npm.
    'BaseFormNode',
    // Part of the signature of `ArrayOfObjectsInputProps` and `ArrayOfPrimitivesInputProps`.
    'BaseInputProps',
    // Imported by 1 published third-party plugin on npm.
    'BlockChildrenObjectField',
    // Part of the signature of `BlockSchemaType`.
    'BlockListObjectField',
    // Imported by 1 published third-party plugin on npm.
    'BlockSchemaType',
    // Part of the signature of `BlockSchemaType`.
    'BlockStyleObjectField',
    // Imported by 2 published third-party plugins on npm.
    'BooleanComponents',
    // Part of the signature of `BooleanComponents` and `FieldProps`.
    'BooleanFieldProps',
    // Imported by 3 published third-party plugins on npm.
    'BooleanInputProps',
    // Part of the signature of `DocumentVersionEvent`.
    'BufferedDocumentEvent',
    // Part of the signature of `BufferedDocumentEvent`.
    'CommittedEvent',
    // Part of the signature of `ArrayOfObjectsInputProps` and `ArrayOfPrimitivesInputProps`.
    'ComplexElementProps',
    // Imported by @sanity/ui-workshop-plugin-sanity.
    'Config',
    // Imported by 1 published third-party plugin on npm.
    'CopyPasteProvider',
    // `@sanity/cli-core` reads it off the studio's own `sanity` package at runtime to compile the
    // schema, and @sanity/vision imports it.
    'createSchema',
    // Imported by 1 published third-party plugin on npm.
    'CrossDatasetReferenceComponents',
    // Part of the signature of `CrossDatasetReferenceComponents`.
    'CrossDatasetReferenceInputProps',
    // Imported by 1 published third-party plugin on npm.
    'DateComponents',
    // Imported by 1 published third-party plugin on npm.
    'DatetimeComponents',
    // Imported by @sanity/rich-date-input.
    'DateTimeInput',
    // Part of the signature of `DateTimeInput`.
    'DateTimeInputProps',
    // Imported by @sanity/sfcc.
    'DecorationMember',
    // Imported by @sanity/embeddings-index-ui and sanity-plugin-documents-pane.
    'DefaultPreview',
    // Part of the signature of `DefaultPreview`.
    'DefaultPreviewProps',
    // Imported by @sanity/ailf, the `sanity init` templates of @sanity/cli,
    // @sanity/language-filter, @sanity/themer and @sanity/themer-legacy.
    'defineConfig',
    // Imported by sanity-plugin-internationalized-array.
    'defineDocumentFieldAction',
    // Imported by @sanity-labs/sanity-plugin-resonance and 4 published third-party plugins on npm.
    'defineDocumentInspector',
    // Imported by @sanity/ailf, @sanity/assist, the `sanity init` templates of @sanity/cli,
    // @sanity/code-input, @sanity/debug-preview-url-secret-plugin,
    // @sanity/document-internationalization, @sanity/google-maps-input, @sanity/language-filter,
    // @sanity/themer, @sanity/themer-legacy, @sanity/vision, sanity-plugin-asset-source-unsplash,
    // sanity-plugin-internationalized-array and sanity-plugin-media.
    'definePlugin',
    // Imported by the `sanity init` templates of @sanity/cli.
    'DocumentActionComponent',
    // Imported by the `sanity init` templates of @sanity/cli.
    'DocumentActionConfirmDialogProps',
    // Part of the signature of `DocumentActionDialogProps`.
    'DocumentActionCustomDialogComponentProps',
    // Imported by the `sanity init` templates of @sanity/cli and
    // @sanity/document-internationalization.
    'DocumentActionDescription',
    // Imported by 2 published third-party plugins on npm.
    'DocumentActionDialogProps',
    // Part of the signature of `DocumentActionDescription`.
    'DocumentActionGroup',
    // Part of the signature of `DocumentActionDialogProps`.
    'DocumentActionModalDialogProps',
    // Part of the signature of `DocumentActionDialogProps`.
    'DocumentActionPopoverDialogProps',
    // Imported by the `sanity init` templates of @sanity/cli and
    // @sanity/document-internationalization.
    'DocumentActionProps',
    // Imported by 7 published third-party plugins on npm.
    'DocumentActionsContext',
    // Imported by the `sanity init` templates of @sanity/cli.
    'DocumentActionsResolver',
    // Part of the signature of `DocumentActionsContext`.
    'DocumentActionsVersionType',
    // Part of the signature of `Source`.
    'DocumentAskToEditEnabledContext',
    // Part of the signature of `DocumentStackAvailability` and `DraftsModelDocument`.
    'DocumentAvailability',
    // Imported by 5 published third-party plugins on npm.
    'DocumentBadgeComponent',
    // Imported by @sanity/document-internationalization and sanity-plugin-workflow.
    'DocumentBadgeDescription',
    // Imported by @sanity/document-internationalization and sanity-plugin-workflow.
    'DocumentBadgeProps',
    // Part of the signature of `Source`.
    'DocumentBadgesContext',
    // Part of the signature of `DocumentPluginOptions`.
    'DocumentBadgesResolver',
    // Part of the signature of `Source`.
    'DocumentCommentsEnabledContext',
    // Imported by 4 published third-party plugins on npm.
    'DocumentComponents',
    // Imported by @sanity/assist.
    'DocumentFieldAction',
    // Imported by @sanity/assist.
    'DocumentFieldActionDivider',
    // Imported by @sanity/assist.
    'DocumentFieldActionGroup',
    // Part of the signature of `DocumentFieldAction`.
    'DocumentFieldActionHook',
    // Imported by @sanity/assist.
    'DocumentFieldActionItem',
    // Imported by @sanity/assist.
    'DocumentFieldActionNode',
    // Imported by @sanity/assist, @sanity/personalization-plugin and
    // sanity-plugin-internationalized-array.
    'DocumentFieldActionProps',
    // Part of the signature of `DocumentPluginOptions`.
    'DocumentFieldActionsResolver',
    // Part of the signature of `Source`.
    'DocumentFieldActionsResolverContext',
    // Part of the signature of `DocumentFieldActionGroup` and `DocumentFieldActionItem`.
    'DocumentFieldActionStatus',
    // Part of the signature of `DocumentFieldActionGroup` and `DocumentFieldActionItem`.
    'DocumentFieldActionTone',
    // Imported by @sanity/assist.
    'DocumentInspector',
    // Part of the signature of `DocumentInspector`.
    'DocumentInspectorComponent',
    // Part of the signature of `Source`.
    'DocumentInspectorContext',
    // Imported by 1 published third-party plugin on npm.
    'DocumentInspectorMenuItem',
    // Imported by @sanity/assist.
    'DocumentInspectorProps',
    // Part of the signature of `DocumentPluginOptions`.
    'DocumentInspectorsResolver',
    // Part of the signature of `DocumentInspector`.
    'DocumentInspectorUseMenuItemProps',
    // Imported by @sanity/language-filter.
    'DocumentLanguageFilterComponent',
    // Imported by @sanity/document-internationalization.
    'DocumentLanguageFilterContext',
    // Part of the signature of `DocumentPluginOptions`.
    'DocumentLanguageFilterResolver',
    // Imported by @sanity/assist.
    'DocumentMutationEvent',
    // Imported by 1 published third-party plugin on npm.
    'DocumentPluginOptions',
    // Imported by sanity-plugin-mux-input.
    'DocumentPreviewStore',
    // Imported by @sanity/assist.
    'DocumentRebaseEvent',
    // Part of the signature of `RemoteSnapshotEvent`.
    'DocumentRemoteMutationEvent',
    // Part of the signature of `DocumentPreviewStore`.
    'DocumentStackAvailability',
    // Imported by sanity-plugin-mux-input.
    'DocumentStore',
    // Part of the signature of `SanityDocument` and `SanityDocumentLike`.
    'DocumentSystem',
    // Part of the signature of `DocumentSystem`.
    'DocumentSystemRef',
    // Part of the signature of `Pair`.
    'DocumentVersion',
    // Part of the signature of `DocumentStore` and `DocumentVersion`.
    'DocumentVersionEvent',
    // Part of the signature of `DocumentPreviewStore`.
    'DraftsModelDocument',
    // Part of the signature of `DocumentPreviewStore`.
    'DraftsModelDocumentAvailability',
    // Part of the signature of `DocumentActionProps` and `DocumentBadgeProps`.
    'EditStateFor',
    // Imported by 1 published third-party plugin on npm.
    'EmailComponents',
    // Part of the signature of `PreviewPath`.
    'FieldName',
    // Imported by @sanity/assist, @sanity/rich-date-input and
    // sanity-plugin-internationalized-array.
    'FieldProps',
    // Part of the signature of `FieldsetRenderMembersCallback` and `FieldsetState`.
    'FieldsetMembers',
    // Part of the signature of `FieldsetDefinition` and `FieldSetMember`.
    'FieldsetRenderMembersCallback',
    // Imported by @sanity/language-filter and sanity-plugin-internationalized-array.
    'FieldsetState',
    // Imported by 2 published third-party plugins on npm.
    'FileComponents',
    // Imported by 1 published third-party plugin on npm.
    'FileInput',
    // Imported by 1 published third-party plugin on npm.
    'FileInputProps',
    // Part of the signature of `UploaderResolver`.
    'FileLike',
    // Part of the signature of `useFormBuilder`.
    'FormBuilderContextValue',
    // Part of the signature of `SanityFormConfig` and `Source`.
    'FormBuilderCustomMarkersComponent',
    // Part of the signature of `SanityFormConfig` and `Source`.
    'FormBuilderMarkersComponent',
    // Part of the signature of `SanityFormConfig` and `Source`.
    'FormComponents',
    // Part of the signature of `FormPatch`.
    'FormDiffMatchPatch',
    // Part of the signature of `FormBuilderProps`.
    'FormDocumentValue',
    // Part of the signature of `FormProviderProps` and `ObjectArrayFormNode`.
    'FormFieldGroup',
    // Imported by sanity-plugin-internationalized-array.
    'FormInsertPatch',
    // Part of the signature of `FormInsertPatch` and `insert`.
    'FormInsertPatchPosition',
    // Imported by @sanity/assist and @sanity/hierarchical-document-list.
    'FormNodePresence',
    // Imported by @sanity/assist, @sanity/code-input, @sanity/personalization-plugin,
    // @sanity/rich-date-input, @sanity/ui-workshop-plugin-sanity and
    // sanity-plugin-internationalized-array.
    'FormPatch',
    // Part of the signature of `FormDiffMatchPatch` and `FormInsertPatch`.
    'FormPatchBase',
    // Imported by 1 published third-party plugin on npm.
    'FormPatchJSONValue',
    // Part of the signature of `FormDiffMatchPatch` and `FormInsertPatch`.
    'FormPatchOrigin',
    // Imported by sanity-plugin-internationalized-array.
    'FormSetIfMissingPatch',
    // Imported by 7 published third-party plugins on npm.
    'FormSetPatch',
    // Imported by 6 published third-party plugins on npm.
    'FormUnsetPatch',
    // Imported by 1 published third-party plugin on npm.
    'GeopointComponents',
    // Part of the signature of `DocumentActionDescription`.
    'GroupableActionDescription',
    // Imported by 2 published third-party plugins on npm.
    'ImageComponents',
    // Imported by 1 published third-party plugin on npm.
    'ImageInput',
    // Imported by 4 published third-party plugins on npm.
    'ImageInputProps',
    // Part of the signature of `ImageUrlParams`.
    'ImageUrlAutoMode',
    // Part of the signature of `ImageUrlParams`.
    'ImageUrlCropMode',
    // Imported by 1 published third-party plugin on npm.
    'ImageUrlFitMode',
    // Part of the signature of `ImageUrlParams`.
    'ImageUrlFormat',
    // Part of the signature of `ImageUrlParams`.
    'ImageUrlOrientation',
    // Imported by 1 published third-party plugin on npm.
    'ImageUrlParams',
    // Part of the signature of `InitialValueMsg`.
    'InitialValueErrorMsg',
    // Part of the signature of `InitialValueMsg`.
    'InitialValueLoadingMsg',
    // Part of the signature of `DocumentStore`.
    'InitialValueMsg',
    // Part of the signature of `DocumentStore`.
    'InitialValueOptions',
    // Part of the signature of `InitialValueMsg`.
    'InitialValueSuccessMsg',
    // Part of the signature of `ArrayOfObjectsInputProps`.
    'InputOnSelectFileFunctionProps',
    // Imported by sanity-plugin-media.
    'InputProps',
    // Imported by @sanity/assist and sanity-plugin-internationalized-array.
    'insert',
    // Part of the signature of `PatchOperations`.
    'InsertPatch',
    // Imported by @sanity/hierarchical-document-list and
    // sanity-plugin-dashboard-widget-document-list.
    'IntentButton',
    // Part of the signature of `ArrayItemError`.
    'InvalidItemTypeError',
    // Imported by 1 published third-party plugin on npm.
    'isArrayOfBlocksInputProps',
    // Imported by 2 published third-party plugins on npm.
    'isArrayOfBlocksSchemaType',
    // Imported by sanity-plugin-cloudinary.
    'isArrayOfObjectsInputProps',
    // Imported by @sanity/assist.
    'isArrayOfObjectsSchemaType',
    // Imported by 1 published third-party plugin on npm.
    'isArrayOfPrimitivesInputProps',
    // Imported by @sanity/assist.
    'isArraySchemaType',
    // Imported by 2 published third-party plugins on npm.
    'isBlockSchemaType',
    // Imported by 1 published third-party plugin on npm.
    'isBooleanInputProps',
    // Imported by 1 published third-party plugin on npm.
    'isBooleanSchemaType',
    // Imported by 1 published third-party plugin on npm.
    'isDeprecatedSchemaType',
    // Imported by 1 published third-party plugin on npm.
    'isFileSchemaType',
    // Imported by 3 published third-party plugins on npm.
    'isImageSchemaType',
    // Imported by 1 published third-party plugin on npm.
    'isNumberInputProps',
    // Imported by 1 published third-party plugin on npm.
    'isNumberSchemaType',
    // Imported by sanity-plugin-internationalized-array.
    'isObjectInputProps',
    // Imported by @sanity/assist and @sanity/language-filter.
    'isObjectSchemaType',
    // Imported by @sanity/personalization-plugin and sanity-plugin-mux-input.
    'isReference',
    // Imported by 4 published third-party plugins on npm.
    'isReferenceSchemaType',
    // Imported by 1 published third-party plugin on npm.
    'isStringInputProps',
    // Imported by 2 published third-party plugins on npm.
    'isStringSchemaType',
    // Imported by the `sanity init` templates of @sanity/cli.
    'LayoutProps',
    // Imported by sanity-plugin-mux-input.
    'LinearProgress',
    // Imported by sanity-plugin-utils.
    'ListenQueryOptions',
    // Part of the signature of `AuthStore`.
    'LoginComponentProps',
    // Part of the signature of `StudioComponents` and `StudioComponentsPluginOptions`.
    'LogoProps',
    // Part of the signature of `ArrayOfObjectsItem`.
    'MemberItemProps',
    // Imported by 1 published third-party plugin on npm.
    'MultipleMutationResult',
    // Part of the signature of `PatchMsg`.
    'MutationPatchMsg',
    // Part of the signature of `DocumentMutationEvent` and `DocumentRebaseEvent`.
    'MutationPayload',
    // Imported by the `sanity init` templates of @sanity/cli.
    'NavbarProps',
    // Part of the signature of `Source`.
    'NewDocumentCreationContext',
    // Imported by 2 published third-party plugins on npm.
    'NewDocumentOptionsContext',
    // Imported by the `sanity init` templates of @sanity/cli.
    'NewDocumentOptionsResolver',
    // Imported by 2 published third-party plugins on npm.
    'NumberComponents',
    // Part of the signature of `FieldProps` and `NumberComponents`.
    'NumberFieldProps',
    // Imported by 7 published third-party plugins on npm.
    'NumberInputProps',
    // Imported by 2 published third-party plugins on npm.
    'ObjectComponents',
    // Imported by @sanity/personalization-plugin.
    'ObjectFieldProps',
    // Imported by the `sanity init` templates of @sanity/cli, @sanity/code-input and
    // @sanity/google-maps-input.
    'ObjectInputProps',
    // Imported by 3 published third-party plugins on npm.
    'ObjectRenderMembersCallback',
    // Part of the signature of `DocumentPreviewStore`.
    'ObserveForPreviewFn',
    // Part of the signature of `DocumentPreviewStore`.
    'ObservePathsFn',
    // Part of the signature of `ArrayOfObjectsInputProps`.
    'OnPathFocusPayload',
    // Part of the signature of `DocumentStore`.
    'OperationError',
    // Part of the signature of `DocumentStore`.
    'OperationSuccess',
    // Part of the signature of `DocumentStore`.
    'Pair',
    // Part of the signature of `Source`.
    'PartialContext',
    // Part of the signature of `PatchEvent`.
    'PatchArg',
    // Part of the signature of `FormBuilderProps` and `FormProviderProps`.
    'PatchChannel',
    // Imported by @sanity/assist, @sanity/document-internationalization and
    // sanity-plugin-internationalized-array.
    'PatchEvent',
    // Imported by @sanity/assist.
    'PatchMsg',
    // Part of the signature of `PatchChannel`.
    'PatchMsgSubscriber',
    // Imported by @sanity/document-internationalization and @sanity/orderable-document-list.
    'PatchOperations',
    // Imported by @sanity/code-input, @sanity/debug-preview-url-secret-plugin and
    // sanity-plugin-asset-source-unsplash.
    'Plugin',
    // Part of the signature of `definePlugin`.
    'PluginFactory',
    // Part of the signature of `BlockAnnotationProps` and `BlockProps`.
    'PortableTextMarker',
    // Part of the signature of `ObserveForPreviewFn`.
    'PreparedSnapshot',
    // Part of the signature of `usePresenceStore`.
    'PresenceStore',
    // Part of the signature of `ObserveForPreviewFn` and `ObservePathsFn`.
    'Previewable',
    // Part of the signature of `ObserveForPreviewFn` and `PreparedSnapshot`.
    'PreviewableType',
    // Imported by 1 published third-party plugin on npm.
    'PreviewMediaDimensions',
    // Part of the signature of `DocumentPreviewStore` and `ObservePathsFn`.
    'PreviewPath',
    // Imported by @sanity/code-input and @sanity/vision.
    'PreviewProps',
    // Part of the signature of `ArrayOfPrimitivesItemMember`.
    'PrimitiveFormNode',
    // Imported by @sanity/code-input.
    'PrimitiveInputElementProps',
    // Part of the signature of `ProjectStore`.
    'ProjectData',
    // Part of the signature of `ProjectStore`.
    'ProjectDatasetData',
    // Part of the signature of `ProjectStore`.
    'ProjectGrants',
    // Part of the signature of `useProjectStore`.
    'ProjectStore',
    // Part of the signature of `StudioComponentsPluginOptions`.
    'ProviderProps',
    // Imported by 3 published third-party plugins on npm.
    'QueryParams',
    // Part of the signature of `PatchMsg`.
    'RebasePatchMsg',
    // Imported by 1 published third-party plugin on npm.
    'ReferenceComponents',
    // Imported by 2 published third-party plugins on npm.
    'ReferenceInputProps',
    // Imported by @sanity/ailf-studio.
    'ReleaseActionComponent',
    // Part of the signature of `ReleaseActionComponent`.
    'ReleaseActionDescription',
    // Part of the signature of `Source`.
    'ReleaseActionsContext',
    // Part of the signature of `DefaultPluginsWorkspaceOptions`.
    'ReleaseActionsResolver',
    // Part of the signature of `ReleaseActionProps` and `TargetPerspective`.
    'ReleaseDocument',
    // Part of the signature of `RemoteSnapshotVersionEvent`.
    'RemoteSnapshotEvent',
    // Part of the signature of `DocumentVersion`.
    'RemoteSnapshotVersionEvent',
    // Part of the signature of `BlockAnnotationProps` and `BlockProps`.
    'RenderAnnotationCallback',
    // Part of the signature of `BlockAnnotationProps` and `BlockProps`.
    'RenderArrayOfObjectsItemCallback',
    // Part of the signature of `ArrayOfPrimitivesInputProps`.
    'RenderArrayOfPrimitivesItemCallback',
    // Part of the signature of `PortableTextInputProps`.
    'RenderBlockActionsCallback',
    // Part of the signature of `RenderBlockActionsCallback`.
    'RenderBlockActionsProps',
    // Part of the signature of `BlockAnnotationProps` and `BlockProps`.
    'RenderBlockCallback',
    // Part of the signature of `PortableTextInputProps`.
    'RenderCustomMarkers',
    // Part of the signature of `BlockAnnotationProps` and `BlockProps`.
    'RenderFieldCallback',
    // Imported by @sanity/code-input.
    'RenderInputCallback',
    // Part of the signature of `FormBuilderContextValue`.
    'RenderItemCallback',
    // Imported by sanity-plugin-hotspot-array.
    'RenderPreviewCallback',
    // Imported by 1 published third-party plugin on npm.
    'RenderPreviewCallbackProps',
    // Part of the signature of `Source`.
    'ResolvedTemplate',
    // Imported by 1 published third-party plugin on npm.
    'ResolveProductionUrlContext',
    // Imported by 2 published third-party plugins on npm.
    'SchemaPluginOptions',
    // Part of the signature of `SchemaValidationProblemGroup`.
    'SchemaValidationProblem',
    // Imported by @sanity/cli-core.
    'SchemaValidationProblemGroup',
    // Part of the signature of `SchemaValidationProblemGroup`.
    'SchemaValidationProblemPath',
    // Part of the signature of `SchemaValidationProblem`.
    'SchemaValidationWarning',
    // Imported by @sanity/assist, @sanity/code-input, @sanity/google-maps-input and
    // sanity-plugin-internationalized-array.
    'set',
    // Imported by @sanity/assist, @sanity/code-input, @sanity/google-maps-input and
    // sanity-plugin-internationalized-array.
    'setIfMissing',
    // Imported by 3 published third-party plugins on npm.
    'SingleWorkspace',
    // Imported by 2 published third-party plugins on npm.
    'SlugComponents',
    // Imported by 5 published third-party plugins on npm.
    'SlugInputProps',
    // Part of the signature of `BufferedDocumentEvent` and `RemoteSnapshotEvent`.
    'SnapshotEvent',
    // Part of the signature of `Source`.
    'SourceOptions',
    // Part of the signature of `SpanDefinition`.
    'SpanComponents',
    // Part of the signature of `SpanSchemaType`.
    'SpanMarksObjectField',
    // Imported by 1 published third-party plugin on npm.
    'SpanSchemaType',
    // Part of the signature of `SpanSchemaType`.
    'SpanTextObjectField',
    // Imported by 1 published third-party plugin on npm.
    'StateTree',
    // Imported by @sanity/assist.
    'StatusButton',
    // Imported by @sanity/assist.
    'StatusButtonProps',
    // Imported by 2 published third-party plugins on npm.
    'StringComponents',
    // Imported by the `sanity init` templates of @sanity/cli.
    'StringFieldProps',
    // Imported by 1 published third-party plugin on npm.
    'StringInput',
    // Imported by the `sanity init` templates of @sanity/cli.
    'StringInputProps',
    // Imported by @sanity/workbench-cli.
    'Studio',
    // Part of the signature of `Source`.
    'StudioComponents',
    // Part of the signature of `PluginOptions`.
    'StudioComponentsPluginOptions',
    // Imported by next-sanity.
    'StudioProps',
    // Imported by @sanity/ui-workshop-plugin-sanity and next-sanity.
    'StudioProvider',
    // Part of the signature of `StudioProvider`.
    'StudioProviderProps',
    // Imported by 2 published third-party plugins on npm.
    'TextComponents',
    // Imported by 3 published third-party plugins on npm.
    'TextInputProps',
    // Imported by 1 published third-party plugin on npm.
    'ToolLink',
    // Part of the signature of `ToolLink`.
    'ToolLinkProps',
    // Imported by 2 published third-party plugins on npm.
    'ToolMenuProps',
    // Imported by @sanity/assist, @sanity/code-input, @sanity/document-internationalization,
    // @sanity/google-maps-input and sanity-plugin-internationalized-array.
    'unset',
    // Part of the signature of `UploaderResolver` and `UploadEvent`.
    'Uploader',
    // Part of the signature of `ArrayOfObjectsInputProps` and `ArrayOfPrimitivesInputProps`.
    'UploaderResolver',
    // Part of the signature of `ArrayOfObjectsInputProps` and `ArrayOfPrimitivesInputProps`.
    'UploadEvent',
    // Part of the signature of `Uploader`.
    'UploadOptions',
    // Part of the signature of `Uploader`.
    'UploadProgressEvent',
    // Imported by 1 published third-party plugin on npm.
    'UploadState',
    // Imported by 1 published third-party plugin on npm.
    'UrlComponents',
    // Imported by 1 published third-party plugin on npm.
    'useAddonDataset',
    // Imported by @sanity/embeddings-index-ui, @sanity/studio-secrets and sanity-plugin-mux-input.
    'useDocumentPreviewStore',
    // Imported by @sanity/assist, @sanity/document-internationalization, @sanity/vision and
    // sanity-plugin-utils.
    'useDocumentStore',
    // Imported by 2 published third-party plugins on npm.
    'useDocumentVersions',
    // Imported by 3 published third-party plugins on npm.
    'useFormBuilder',
    // Imported by 2 published third-party plugins on npm.
    'useGrantsStore',
    // Imported by @sanity/vision.
    'usePresenceStore',
    // Imported by @sanity/vision.
    'useProjectStore',
    // Imported by @sanity/vision and sanity-plugin-utils.
    'UserAvatar',
    // Part of the signature of `UserAvatar`.
    'UserAvatarProps',
    // Part of the signature of `useUserListWithPermissions`.
    'UserListWithPermissionsHookValue',
    // Part of the signature of `useUserStore`.
    'UserStore',
    // Part of the signature of `UserListWithPermissionsHookValue`.
    'UserWithPermission',
    // Imported by @sanity/workflow-studio-plugin, @sanity/workflows-ui and 1 published third-party
    // plugin on npm.
    'useTemplates',
    // Imported by 2 published third-party plugins on npm.
    'useTools',
    // Imported by @sanity/dashboard.
    'useUserStore',
    // Imported by @sanity/document-internationalization, @sanity/vision,
    // sanity-plugin-internationalized-array and sanity-plugin-utils.
    'useWorkspace',
    // Imported by 1 published third-party plugin on npm.
    'WeakReference',
    // Part of the signature of `DocumentVersionEvent` and `RemoteSnapshotVersionEvent`.
    'WithVersion',
    // Imported by sanity-plugin-workspace-home.
    'WorkspaceOptions',

    // The add-on dataset comments API, under the `Legacy` names that studios opting out of the
    // Comments API with `comments: {legacy: true}` import. `main`, the v6 line, exports the same
    // aliases, so a plugin can import them on both majors.
    'CommentBaseCreatePayloadLegacy',
    'CommentContextLegacy',
    'CommentCreatePayloadLegacy',
    'CommentDocumentLegacy',
    'CommentFieldCreatePayloadLegacy',
    'CommentListBreadcrumbsLegacy',
    'CommentMessageLegacy',
    'CommentOperationsLegacy',
    'CommentPathLegacy',
    'CommentPostPayloadLegacy',
    'CommentReactionItemLegacy',
    'CommentReactionOptionLegacy',
    'CommentReactionShortNamesLegacy',
    'CommentsListBreadcrumbItemLegacy',
    'CommentStatusLegacy',
    'CommentsTextSelectionItemLegacy',
    'CommentsTypeLegacy',
    'CommentsUIModeLegacy',
    'CommentTaskCreatePayloadLegacy',
    'CommentTextSelectionLegacy',
    'CommentThreadItemLegacy',
    'CommentUpdateOperationOptionsLegacy',
    'CommentUpdatePayloadLegacy',
    'LoadableLegacy',

    // Tagged `@internal` in @sanity/types, which this entry re-exports wholesale with
    // `export type *`, as v6 does. No published package was found importing them from here;
    // retagging or removing them in @sanity/types takes them off this entry.
    'CanvasNotificationPayload',
    'ConditionalIndexAccess',
    'CreateIfNotExistsMutation',
    'CreateMutation',
    'CreateOrReplaceMutation',
    'CreateSquashedMutation',
    'DashboardNotificationPayload',
    'DeleteMutation',
    'isArrayOfPrimitivesSchemaType',
    'isArrayOfStringsSchemaType',
    'isAssetAspect',
    'isBlockChildrenObjectField',
    'isBlockListObjectField',
    'isBlockStyleObjectField',
    'isCrossDatasetReferenceSchemaType',
    'isDateTimeSchemaType',
    'isDeprecationConfiguration',
    'isPrimitiveSchemaType',
    'isSpanSchemaType',
    'MendozaEffectPair',
    'MendozaPatch',
    'Mutation',
    'MutationOperationName',
    'MutationSelection',
    'ObjectSchemaTypeWithOptions',
    'PatchMutation',
    'PatchMutationOperation',
    'RuleClass',
    'RuleSpecConstraint',
    'SingleMutationResult',
    'StrictVersionLayeringOptions',
    'StudioNotificationPayload',
    'TransactionLogEvent',
    'TransactionLogEventWithEffects',
    'TransactionLogEventWithMutations',
    'TransactionLogMutation',
    'ValidationErrorClass',
    'ValidationErrorOptions',
    'Validator',
    'Validators',

    // Tagged `@internal` in @sanity/client and re-exported through `core/util/draftUtils`, as on
    // v6. No published package was found importing them from here.
    'DraftId',
    'PublishedId',

    // Comments components, hooks and types. v6 exports them from this entry too, and v7 keeps v6's
    // hidden API on its v6 entry so code written for v6 keeps working. No published package was
    // found importing them from here.
    'CommentBaseCreatePayload',
    'CommentContext',
    'CommentCreatePayload',
    'CommentDeleteDialog',
    'CommentDocument',
    'CommentFieldCreatePayload',
    'CommentIntentGetter',
    'CommentListBreadcrumbs',
    'CommentMessage',
    'CommentOperations',
    'CommentPath',
    'CommentPostPayload',
    'CommentReactionItem',
    'CommentReactionOption',
    'CommentReactionShortNames',
    'CommentsAuthoringPathProvider',
    'CommentsEnabledProvider',
    'CommentsIntentProvider',
    'CommentsIntentProviderProps',
    'CommentsList',
    'CommentsListBreadcrumbItem',
    'CommentStatus',
    'CommentsTextSelectionItem',
    'CommentsType',
    'CommentsUIMode',
    'CommentTaskCreatePayload',
    'CommentTextSelection',
    'CommentThreadItem',
    'CommentUpdateOperationOptions',
    'CommentUpdatePayload',
    'useComments',
    'useCommentsEnabled',
    'useCommentsMode',

    // Preview components and their props. v6 exports them from this entry too, and v7 keeps v6's
    // hidden API on its v6 entry so code written for v6 keeps working. No published package was
    // found importing them from here.
    'BlockImagePreview',
    'BlockImagePreviewProps',
    'BlockPreview',
    'CompactPreview',
    'CompactPreviewProps',
    'DetailPreview',
    'DetailPreviewProps',
    'GeneralDocumentListLayoutKey',
    'InlinePreview',
    'InlinePreviewProps',
    'MediaPreview',
    'MediaPreviewProps',
    'PreviewComponent',
    'TemplatePreview',
    'TemplatePreviewProps',

    // Form inputs, patches and form types. v6 exports them from this entry too, and v7 keeps v6's
    // hidden API on its v6 entry so code written for v6 keeps working. No published package was
    // found importing them from here.
    'ArrayOfObjectOptionsInput',
    'ArrayOfObjectsInput',
    'ArrayOfOptionsInput',
    'ArrayOfPrimitiveOptionsInput',
    'ArrayOfPrimitivesItem',
    'AssetAccessPolicy',
    'AssetSourcesResolver',
    'BooleanInput',
    'CrossDatasetReferenceInput',
    'DateInput',
    'DateInputProps',
    'dec',
    'diffMatchPatch',
    'EmailInput',
    'EmailInputProps',
    'FormBuilderInputComponentMap',
    'FormDecPatch',
    'FormIncPatch',
    'inc',
    'isObjectItemProps',
    'NumberInput',
    'ObjectInput',
    'PrimitiveInputProps',
    'PrimitiveMemberItemProps',
    'ReferenceInput',
    'ResolvedUploader',
    'SelectInput',
    'SlugInput',
    'TagsArrayInput',
    'TagsArrayInputProps',
    'TelephoneInput',
    'TelephoneInputProps',
    'TextInput',
    'TransformPatches',
    'UniversalArrayInput',
    'UrlInput',
    'UrlInputProps',
    'useDidUpdate',

    // Document events, history and preview store API. v6 exports them from this entry too, and v7
    // keeps v6's hidden API on its v6 entry so code written for v6 keeps working. No published
    // package was found importing them from here.
    'BaseEvent',
    'CreateDocumentVersionEvent',
    'CreateLiveDocumentEvent',
    'DeleteDocumentGroupEvent',
    'DeleteDocumentVersionEvent',
    'DocumentGroupEvent',
    'EditDocumentVersionEvent',
    'EventsStoreRevision',
    'HistoryClearedEvent',
    'HistoryStore',
    'InvalidationChannelEvent',
    'isCreateDocumentVersionEvent',
    'isCreateLiveDocumentEvent',
    'isDeleteDocumentGroupEvent',
    'isDeleteDocumentVersionEvent',
    'isEditDocumentVersionEvent',
    'isNonSelectableTerminalEvent',
    'isPublishDocumentVersionEvent',
    'isScheduleDocumentVersionEvent',
    'isUnpublishDocumentEvent',
    'isUnscheduleDocumentVersionEvent',
    'isUpdateLiveDocumentEvent',
    'MutationResult',
    'ObserveDocumentAvailabilityFn',
    'PublishDocumentVersionEvent',
    'ScheduleDocumentVersionEvent',
    'UnpublishDocumentEvent',
    'UnscheduleDocumentVersionEvent',
    'UpdateLiveDocumentEvent',
    'useHistoryStore',

    // Studio layout components, copy and paste, and the add-on dataset provider. v6 exports them
    // from this entry too, and v7 keeps v6's hidden API on its v6 entry so code written for v6
    // keeps working. No published package was found importing them from here.
    'AddonDatasetProvider',
    'BaseOptions',
    'CopyOptions',
    'CopyPasteContextType',
    'DocumentMeta',
    'PasteOptions',
    'SanityClipboardItem',
    'StudioLogo',
    'StudioNavbar',
    'StudioToolMenu',
    'useCopyPaste',

    // Other hidden API. v6 exports them from this entry too, and v7 keeps v6's hidden API on its v6
    // entry so code written for v6 keeps working. No published package was found importing them
    // from here.
    'Annotation',
    'AnnotationDetails',
    'Chunk',
    'ChunkType',
    'CircularProgress',
    'DuplicateActionProps',
    'DuplicateDocumentActionComponent',
    'Loadable',
    'MissingConfigFile',
    'RovingFocusNavigationType',
    'RovingFocusProps',
    'StudioLocaleResourceKeys',
    'useRovingFocus',
    'ValidationLocaleResourceKeys',
  ],
  'sanity/router': [],
  'sanity/structure': [
    // Part of the signature of `PaneRouterContextValue`.
    'BackLinkProps',
    // Part of the signature of `PaneRouterContextValue`.
    'ChildLinkProps',
    // Imported by @sanity/assist.
    'DocumentInspectorHeader',
    // Imported by 2 published third-party plugins on npm.
    'DocumentPane',
    // Imported by @sanity/assist.
    'DocumentPaneNode',
    // Imported by @sanity/assist.
    'DocumentPaneProvider',
    // Part of the signature of `DocumentPane` and `DocumentPaneProvider`.
    'DocumentPaneProviderProps',
    // Part of the signature of `PaneRouterContextValue`.
    'EditReferenceOptions',
    // Imported by 1 published third-party plugin on npm.
    'getOrderingMenuItemsForSchemaType',
    // Imported by 3 published third-party plugins on npm.
    'PaneLayout',
    // Imported by @sanity/assist.
    'PaneRouterContextValue',
    // Part of the signature of `PaneRouterContextValue`.
    'ParameterizedLinkProps',
    // Part of the signature of `PaneRouterContextValue`.
    'ReferenceChildLinkProps',
    // Imported by @sanity/hierarchical-document-list.
    'RouterPaneGroup',
    // Imported by 1 published third-party plugin on npm.
    'RouterPanes',
    // Part of the signature of `PaneRouterContextValue` and `RouterPaneGroup`.
    'RouterPaneSibling',
    // Imported by 6 published third-party plugins on npm.
    'StructureResolverContext',
    // Imported by @sanity/assist, @sanity/document-internationalization and
    // sanity-plugin-internationalized-array.
    'useDocumentPane',
    // Imported by @sanity/assist, @sanity/document-internationalization and sanity-plugin-utils.
    'usePaneRouter',

    // Structure builder helpers. v6 exports them from this entry too, and v7 keeps v6's hidden API
    // on its v6 entry so code written for v6 keeps working. No published package was found
    // importing them from here.
    'Builder',
    'component',
    'createStructureBuilder',
    'DEFAULT_INTENT_HANDLER',
    'defaultInitialValueTemplateItems',
    'defaultIntentChecker',
    'documentFromEditor',
    'documentFromEditorWithInitialValue',
    'form',
    'getOrderingMenuItem',
    'getTypeNamesFromFilter',
    'HELP_URL',
    'isDocumentListItem',
    'maybeSerializeInitialValueTemplateItem',
    'maybeSerializeMenuItem',
    'maybeSerializeMenuItemGroup',
    'maybeSerializeView',
    'menuItemsFromInitialValueTemplateItems',
    'SerializeError',
    'shallowIntentChecker',
    'SortMenuItem',
    'StructureBuilderOptions',

    // Pane node types of the structure resolver. v6 exports them from this entry too, and v7 keeps
    // v6's hidden API on its v6 entry so code written for v6 keeps working. No published package
    // was found importing them from here.
    'CustomComponentPaneNode',
    'DocumentFieldMenuActionNode',
    'DocumentListPaneNode',
    'ListPaneNode',
    'PaneListItem',
    'PaneListItemDivider',
    'PaneMenuItem',
    'PaneMenuItemGroup',
    'PaneNode',
    'PaneNodeResolver',
    'RouterPaneSiblingContext',
    'SerializablePaneNode',
    'UnresolvedPaneNode',

    // Pane components, their props and the document title hook. v6 exports them from this entry
    // too, and v7 keeps v6's hidden API on its v6 entry so code written for v6 keeps working. No
    // published package was found importing them from here.
    'ConfirmDeleteDialog',
    'ConfirmDeleteDialogProps',
    'DocumentListPane',
    'DocumentListPaneProps',
    'useDocumentTitle',
    'UseDocumentTitle',
  ],
  'sanity/presentation': [],
  'sanity/i18n': [
    // Imported by the locale packages sanity-io/locales generates: each one wraps its resource
    // bundles in it.
    'removeUndefinedLocaleResources',
  ],
}
