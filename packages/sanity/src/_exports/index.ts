import 'ui5/styles.css'
import '@sanity/ui/styles.css'
// oxlint-disable-next-line import/no-unassigned-import -- side effect: keeps the module augmentations declared by this module on the public type surface
import '../core/form/types/definitionExtensions'

export {useCanvasCompanionDoc} from '../core/canvas/actions/useCanvasCompanionDoc'
export {type ChangeIndicatorProps} from '../core/changeIndicators/ChangeIndicator'
export {type ConnectorContextValue} from '../core/changeIndicators/ConnectorContext'
export {type ChangeConnectorRootProps} from '../core/changeIndicators/overlay/ChangeConnectorRoot'
export {
  type ChangeIndicatorTrackerContextValue,
  type TrackedArea,
  type TrackedChange,
} from '../core/changeIndicators/types'
export {
  type CommentInputHandle,
  type CommentInputProps,
} from '../core/comments/components/pte/comment-input/CommentInput'
export {type CommentsSelectedPath} from '../core/comments/context/selected-path/types'
export {
  type CommentBaseCreatePayload,
  type CommentContext,
  type CommentCreatePayload,
  type CommentDocument,
  type CommentFieldCreatePayload,
  type CommentIntentGetter,
  type CommentListBreadcrumbs,
  type CommentMessage,
  type CommentOperations,
  type CommentPath,
  type CommentPostPayload,
  type CommentReactionItem,
  type CommentReactionOption,
  type CommentReactionShortNames,
  type CommentStatus,
  type CommentTaskCreatePayload,
  type CommentTextSelection,
  type CommentThreadItem,
  type CommentUpdateOperationOptions,
  type CommentUpdatePayload,
  type CommentsListBreadcrumbItem,
  type CommentsTextSelectionItem,
  type CommentsType,
  type CommentsUIMode,
  type Loadable,
} from '../core/comments/types'
export {
  type CommentBaseCreatePayload as CommentBaseCreatePayloadLegacy,
  type CommentContext as CommentContextLegacy,
  type CommentCreatePayload as CommentCreatePayloadLegacy,
  type CommentDocument as CommentDocumentLegacy,
  type CommentFieldCreatePayload as CommentFieldCreatePayloadLegacy,
  type CommentListBreadcrumbs as CommentListBreadcrumbsLegacy,
  type CommentMessage as CommentMessageLegacy,
  type CommentOperations as CommentOperationsLegacy,
  type CommentPath as CommentPathLegacy,
  type CommentPostPayload as CommentPostPayloadLegacy,
  type CommentReactionItem as CommentReactionItemLegacy,
  type CommentReactionOption as CommentReactionOptionLegacy,
  type CommentReactionShortNames as CommentReactionShortNamesLegacy,
  type CommentStatus as CommentStatusLegacy,
  type CommentTaskCreatePayload as CommentTaskCreatePayloadLegacy,
  type CommentTextSelection as CommentTextSelectionLegacy,
  type CommentThreadItem as CommentThreadItemLegacy,
  type CommentUpdateOperationOptions as CommentUpdateOperationOptionsLegacy,
  type CommentUpdatePayload as CommentUpdatePayloadLegacy,
  type CommentsListBreadcrumbItem as CommentsListBreadcrumbItemLegacy,
  type CommentsTextSelectionItem as CommentsTextSelectionItemLegacy,
  type CommentsType as CommentsTypeLegacy,
  type CommentsUIMode as CommentsUIModeLegacy,
  type Loadable as LoadableLegacy,
} from '../core/comments/types'
export {type BetaBadgeProps} from '../core/components/BetaBadge'
export {type CollapseMenuProps} from '../core/components/collapseMenu/CollapseMenu'
export {
  type CollapseMenuButtonProps,
  type CommonProps,
} from '../core/components/collapseMenu/CollapseMenuButton'
export {
  type CommandListElementType,
  type CommandListGetItemDisabledCallback,
  type CommandListGetItemKeyCallback,
  type CommandListGetItemSelectedCallback,
  type CommandListHandle,
  type CommandListItemContext,
  type CommandListProps,
  type CommandListRenderItemCallback,
} from '../core/components/commandList/types'
export {type ErrorActionsProps} from '../core/components/errorActions/ErrorActions'
export {type ErrorWithId} from '../core/components/errorActions/types'
export {
  type GetHookCollectionStateProps,
  type HookCollectionActionHook,
} from '../core/components/hookCollection/types'
export {type HotkeysProps, Hotkeys} from '../core/components/Hotkeys'
export {type InsufficientPermissionsMessageProps} from '../core/components/InsufficientPermissionsMessage'
export {type PreviewCardContextValue} from '../core/components/previewCard/PreviewCard'
export {type TemplatePreviewProps} from '../core/components/previews/template/TemplatePreview'
export {
  type GeneralDocumentListLayoutKey,
  type GeneralPreviewLayoutKey,
  type PortableTextPreviewLayoutKey,
  type PreviewComponent,
  type PreviewLayoutKey,
  type PreviewMediaDimensions,
  type PreviewProps,
} from '../core/components/previews/types'
export {
  type TrackerContextGetSnapshot,
  type TrackerContextStore,
} from '../core/components/react-track-elements/hooks'
export {
  type IsEqualFunction,
  type Reported,
  type ReporterHook,
} from '../core/components/react-track-elements/types'
export {type RelativeTimeProps} from '../core/components/RelativeTime'
export {
  type RovingFocusNavigationType,
  type RovingFocusProps,
} from '../core/components/rovingFocus/types'
export {type ScrollContainerProps} from '../core/components/scroll/scrollContainer'
export {type TextWithToneProps} from '../core/components/textWithTone/TextWithTone'
export {type ZIndexContextValueKey} from '../core/components/transitional/LegacyLayerProvider'
export {AvatarSkeleton} from '../core/components/userAvatar/UserAvatar'
export {type ZIndexContextValue} from '../core/components/zOffsets/types'
export {
  type AuthConfig,
  type AuthProvider,
  type CookielessCompatibleLoginMethod,
  type LoginMethod,
  type OAuthAuthConfig,
  type OAuthConfig,
  type LegacyAuthConfig,
} from '../core/config/auth/types'
export {defineConfig} from '../core/config/defineConfig'
export {definePlugin, type PluginFactory} from '../core/config/definePlugin'
export {defineSingleton} from '../core/config/defineSingleton'
export {
  type DocumentActionComponent,
  type DocumentActionConfirmDialogProps,
  type DocumentActionCustomDialogComponentProps,
  type DocumentActionDescription,
  type DocumentActionDialogProps,
  type DocumentActionGroup,
  type DocumentActionKeys,
  type DocumentActionModalDialogProps,
  type DocumentActionPopoverDialogProps,
  type DocumentActionProps,
  type DuplicateActionProps,
  type DuplicateDocumentActionComponent,
  isSanityDefinedAction,
  type SanityDefinedAction,
} from '../core/config/document/actions'
export {
  type DocumentBadgeComponent,
  type DocumentBadgeDescription,
  type DocumentBadgeProps,
} from '../core/config/document/badges'
export {defineDocumentFieldAction} from '../core/config/document/fieldActions/define'
export {
  type DocumentFieldAction,
  type DocumentFieldActionDivider,
  type DocumentFieldActionGroup,
  type DocumentFieldActionHook,
  type DocumentFieldActionItem,
  type DocumentFieldActionNode,
  type DocumentFieldActionProps,
  type DocumentFieldActionsResolver,
  type DocumentFieldActionsResolverContext,
  type DocumentFieldActionStatus,
  type DocumentFieldActionTone,
} from '../core/config/document/fieldActions/types'
export {
  defineDocumentInspector,
  type DocumentInspector,
  type DocumentInspectorComponent,
  type DocumentInspectorMenuItem,
  type DocumentInspectorProps,
  type DocumentInspectorUseMenuItemProps,
} from '../core/config/document/inspector'
export {type FormComponents} from '../core/config/form/types'
export {
  type ReleaseActionComponent,
  type ReleaseActionDescription,
  type ReleaseActionProps,
  type ReleaseActionsContext,
} from '../core/config/releases/actions'
export {type SchemaErrorContext} from '../core/config/SchemaError'
export {
  type ActiveToolLayoutProps,
  type LayoutProps,
  type LogoProps,
  type NavbarProps,
  type ProviderProps,
  type StudioComponents,
  type StudioComponentsPluginOptions,
  type ToolMenuProps,
  type NavbarAction,
} from '../core/config/studio/types'
export {
  type ActionComponent,
  type AppsOptions,
  type AssetSourceResolver,
  type AsyncComposableOption,
  type AsyncConfigPropertyReducer,
  type BaseActionDescription,
  type BetaFeatures,
  type ComposableOption,
  type Config,
  type ConfigContext,
  type ConfigPropertyReducer,
  type DefaultPluginsWorkspaceOptions,
  type DocumentActionsContext,
  type DocumentActionsResolver,
  type DocumentActionsVersionType,
  type DocumentAskToEditEnabledContext,
  type DocumentBadgesContext,
  type DocumentBadgesResolver,
  type DocumentCommentsEnabledContext,
  type DocumentInspectorContext,
  type DocumentInspectorsResolver,
  type DocumentLanguageFilterComponent,
  type DocumentLanguageFilterContext,
  type DocumentLanguageFilterResolver,
  type DocumentLayoutProps,
  type DocumentPluginOptions,
  type FederatedAssetSourcesConfig,
  type FederatedAssetSourceViewInfo,
  type GroupableActionDescription,
  type MediaLibraryConfig,
  type MissingConfigFile,
  type NewDocumentCreationContext,
  type NewDocumentOptionsContext,
  type NewDocumentOptionsResolver,
  type PartialContext,
  type Plugin,
  type PluginOptions,
  type PreparedConfig,
  type ReleaseActionsResolver,
  type ReleaseMetadataConfig,
  type ResolveProductionUrlContext,
  type SanityFormConfig,
  type SchemaPluginOptions,
  type SingletonDefinition,
  type SingletonsResolver,
  type SingleWorkspace,
  type TemplateResolver,
  type Tool,
  type UnresolvedSingletonDefinition,
  type VariantConditionMap,
  type VariantConditions,
  type VariantConditionsContext,
  type VariantConditionValue,
  type VariantTypeConfig,
  type VariantTypeContext,
  type VariantTypesConfig,
  type Workspace,
  type WorkspaceClientOptions,
  type WorkspaceHiddenContext,
  type WorkspaceHiddenProperty,
  type WorkspaceOptions,
  type WorkspaceSummary,
} from '../core/config/types'
export {isDev, isProd} from '../core/environment'
export {type FeedbackDialogProps} from '../core/feedback/components/FeedbackDialog'
export {type StudioFeedbackDialogProps} from '../core/feedback/components/StudioFeedbackDialog'
export {type SendFeedbackOptions} from '../core/feedback/hooks/useInStudioFeedback'
export {
  type BaseFeedbackTags,
  type DynamicFeedbackTags,
  type FeedbackContextValue,
  type FeedbackPayload,
  type Sentiment,
  type TagValue,
} from '../core/feedback/types'
export {type FromToProps} from '../core/field/diff/components/FromTo'
export {type FromToArrowDirection} from '../core/field/diff/components/FromToArrow'
export {type MetaInfoProps} from '../core/field/diff/components/MetaInfo'
export {
  type Annotation,
  type AnnotationDetails,
  type ArrayDiff,
  type BooleanDiff,
  type ChangeNode,
  type ChangeTitlePath,
  type Diff,
  type DiffComponent,
  type DiffComponentOptions,
  type DiffComponentResolver,
  type DiffProps,
  type FieldChangeNode,
  type FieldOperationsAPI,
  type FromToIndex,
  type GroupChangeNode,
  type ItemDiff,
  type NullDiff,
  type NumberDiff,
  type ObjectDiff,
  type ReferenceDiff,
  type StringDiff,
  type StringDiffSegment,
  type StringSegmentChanged,
  type StringSegmentUnchanged,
  type TypeChangeDiff,
  type Chunk,
  type ChunkType,
} from '../core/field/types'
export {pathToString, stringToPath} from '../core/field/paths/helpers'
export {type FieldPreviewComponent} from '../core/field/preview/types'
export {type FieldValueError} from '../core/field/validation'
export {type FIXME} from '../core/FIXME'
export {type FormFieldProps} from '../core/form/components/formField/FormField'
export {type FormFieldHeaderTextProps} from '../core/form/components/formField/FormFieldHeaderText'
export {type FormFieldSetProps} from '../core/form/components/formField/FormFieldSet'
export {type FieldStatusProps} from '../core/form/components/formField/FormFieldStatus'
export {type FormFieldValidationStatusProps} from '../core/form/components/formField/FormFieldValidationStatus'
export {
  type FormInputAbsolutePathArg,
  type FormInputRelativePathArg,
} from '../core/form/components/FormInput'
export {type FormValueContextValue, useFormValue} from '../core/form/contexts/FormValue'
export {useGetFormValue} from '../core/form/contexts/GetFormValue'
export {type FieldActionMenuProps} from '../core/form/field/actions/FieldActionMenu'
export {type FieldActionsProps} from '../core/form/field/actions/FieldActionsResolver'
export {type FormBuilderContextValue} from '../core/form/FormBuilderContext'
export {type VirtualizerScrollInstance} from '../core/form/inputs/arrays/ArrayOfObjectsInput/List/useVirtualizerScrollInstance'

// Code-split facades. Same names and props; the implementation loads on first render so the
// form runtime and the Portable Text editor are not in the login screen's import graph.

export {type DateInputProps} from '../core/form/inputs/DateInputs/DateInput'
export {type DateTimeInputProps} from '../core/form/inputs/DateInputs/DateTimeInput'
export {type EmailInputProps} from '../core/form/inputs/EmailInput'
export {type AssetAccessPolicy} from '../core/form/inputs/files/types'
export {type PortableTextMemberItem} from '../core/form/inputs/PortableText/PortableTextInput'
export {type SlugInputProps} from '../core/form/inputs/Slug/SlugInput'
export {type TagsArrayInputProps} from '../core/form/inputs/TagsArrayInput'
export {type TelephoneInputProps} from '../core/form/inputs/TelephoneInput'
export {type TextInputProps} from '../core/form/inputs/TextInput'
export {type UrlInputProps} from '../core/form/inputs/UrlInput'
export {
  EditPortal,
  EnhancedObjectDialog,
  FormBuilder,
  PortableTextInput as BlockEditor,
  PortableTextInput,
} from '../core/form/publicLazy'
export {type MemberItemProps} from '../core/form/members/array/items/ArrayOfObjectsItem'
export {type PrimitiveMemberItemProps} from '../core/form/members/array/items/ArrayOfPrimitivesItem'
export {type MemberFieldProps} from '../core/form/members/object/MemberField'
export {type ObjectInputMemberProps} from '../core/form/members/object/ObjectInputMember'
export {type ObjectMembersProps} from '../core/form/members/object/ObjectInputMembers'
export {dec, diffMatchPatch, inc, insert, set, setIfMissing, unset} from '../core/form/patch/patch'
export {
  type MutationPatchMsg,
  type PatchChannel,
  type PatchMsg,
  type PatchMsgSubscriber,
  type RebasePatchMsg,
} from '../core/form/patch/PatchChannel'
export {
  type FormDecPatch,
  type FormDiffMatchPatch,
  type FormIncPatch,
  type FormInsertPatch,
  type FormInsertPatchPosition,
  type FormPatch,
  type FormPatchBase,
  type FormPatchJSONValue,
  type FormPatchOrigin,
  type FormSetIfMissingPatch,
  type FormSetPatch,
  type FormUnsetPatch,
  type PatchArg,
} from '../core/form/patch/types'
export {ALL_FIELDS_GROUP} from '../core/form/store/constants'
export {type ProvenanceDiffAnnotation} from '../core/form/store/types/diff'
export {type FormFieldGroup} from '../core/form/store/types/fieldGroup'
export {type FieldsetMembers, type FieldsetState} from '../core/form/store/types/fieldsetState'
export {
  type ArrayItemError,
  type DuplicateKeysError,
  type FieldError,
  type IncompatibleTypeError,
  type InvalidItemTypeError,
  type MissingKeysError,
  type MixedArrayError,
  type TypeAnnotationMismatchError,
  type UndeclaredMembersError,
} from '../core/form/store/types/memberErrors'
export {
  type ArrayOfObjectsItemMember,
  type ArrayOfObjectsMember,
  type ArrayOfPrimitivesItemMember,
  type ArrayOfPrimitivesMember,
  type DecorationMember,
  type FieldMember,
  type FieldSetMember,
  type FieldsetRenderMembersCallback,
  type ObjectMember,
} from '../core/form/store/types/members'
export {
  type ArrayOfObjectsFormNode,
  type ArrayOfPrimitivesFormNode,
  type BaseFormNode,
  type BooleanFormNode,
  type ComputeDiff,
  type DocumentFormNode,
  type HiddenField,
  type NodeChronologyProps,
  type NodeDiffProps,
  type NumberFormNode,
  type ObjectArrayFormNode,
  type ObjectFormNode,
  type ObjectRenderMembersCallback,
  type PrimitiveFormNode,
  type StringFormNode,
} from '../core/form/store/types/nodes'
export {type StateTree} from '../core/form/store/types/state'
export {type FormState, type UseFormStateOptions} from '../core/form/store/useFormState'
export {
  type ExpandFieldSetOperation,
  type ExpandOperation,
  type ExpandPathOperation,
  type SetActiveGroupOperation,
} from '../core/form/store/utils/getExpandOperations'
export {type ParseError} from '../core/form/store/utils/mergeParseErrors'
export {type FormCallbacksValue} from '../core/form/studio/contexts/FormCallbacks'
export {type FormBuilderProps} from '../core/form/studio/FormBuilder'
export {type FormProviderProps} from '../core/form/studio/FormProvider'
export {type StudioCrossDatasetReferenceInputProps as CrossDatasetReferenceInputProps} from '../core/form/studio/inputs/crossDatasetReference/StudioCrossDatasetReferenceInput'
export {type StudioReferenceInputProps as ReferenceInputProps} from '../core/form/studio/inputs/reference/StudioReferenceInput'
export {type FileInputProps} from '../core/form/studio/inputs/StudioFileInput'
export {type ImageInputProps} from '../core/form/studio/inputs/StudioImageInput'
export {
  type AssetSourcesResolver,
  type FileLike,
  type ResolvedUploader,
  type Uploader,
  type UploaderDef,
  type UploaderResolver,
  type UploadOptions,
  type UploadProgressEvent,
} from '../core/form/studio/uploads/types'
export {
  type ArrayInputFunctionsProps,
  // oxlint-disable-next-line no-deprecated -- will fix in follow up PR
  type FormBuilderCustomMarkersComponent,
  type FormBuilderFilterFieldFn,
  type FormBuilderInputComponentMap,
  type FormBuilderMarkersComponent,
  // oxlint-disable-next-line no-deprecated -- will fix in follow up PR
  type PortableTextMarker,
  // oxlint-disable-next-line no-deprecated -- will fix in follow up PR
  type RenderBlockActionsCallback,
  // oxlint-disable-next-line no-deprecated -- will fix in follow up PR
  type RenderBlockActionsProps,
  // oxlint-disable-next-line no-deprecated -- will fix in follow up PR
  type RenderCustomMarkers,
} from '../core/form/types/_transitional'
export {
  isArrayOfBlocksInputProps,
  isArrayOfObjectsInputProps,
  isArrayOfPrimitivesInputProps,
  isBooleanInputProps,
  isNumberInputProps,
  isObjectInputProps,
  isObjectItemProps,
  isStringInputProps,
} from '../core/form/types/asserters'
export {
  type BlockAnnotationProps,
  type BlockDecoratorProps,
  type BlockListItemProps,
  type BlockProps,
  type BlockStyleProps,
  type MarkdownConfig,
  type PortableTextPluginsProps,
} from '../core/form/types/blockProps'
export {
  type ArrayInputCopyEvent,
  type ArrayInputInsertEvent,
  type ArrayInputMoveItemEvent,
  type UploadEvent,
} from '../core/form/types/event'
export {
  type ArrayFieldProps,
  type ArrayOfPrimitivesFieldProps,
  type BaseFieldProps,
  type BooleanFieldProps,
  // oxlint-disable-next-line no-deprecated -- exported as on v6, where it is already deprecated
  type FieldCommentsProps,
  type FieldProps,
  type NumberFieldProps,
  type ObjectFieldProps,
  type PrimitiveFieldProps,
  type StringFieldProps,
} from '../core/form/types/fieldProps'
export {type FormDocumentValue} from '../core/form/types/formDocumentValue'
export {
  type ArrayOfObjectsInputProps,
  type ArrayOfPrimitivesElementType,
  type ArrayOfPrimitivesInputProps,
  type BaseInputProps,
  type BooleanInputProps,
  type ComplexElementProps,
  type EditorChange,
  type InputOnSelectFileFunctionProps,
  type InputProps,
  type NumberInputProps,
  type ObjectInputProps,
  type OnPasteFn,
  type OnPathFocusPayload,
  type PasteData,
  type PortableTextInputProps,
  type PrimitiveInputElementProps,
  type PrimitiveInputProps,
  type StringInputProps,
} from '../core/form/types/inputProps'
export {
  type BaseItemProps,
  type ItemProps,
  type ObjectItem,
  type ObjectItemProps,
  type PrimitiveItemProps,
} from '../core/form/types/itemProps'
export {
  type RenderAnnotationCallback,
  type RenderArrayOfObjectsItemCallback,
  type RenderArrayOfPrimitivesItemCallback,
  type RenderBlockCallback,
  type RenderFieldCallback,
  type RenderInputCallback,
  type RenderItemCallback,
  type RenderPreviewCallback,
  type RenderPreviewCallbackProps,
} from '../core/form/types/renderCallback'
export {type MutationPatch} from '../core/form/utils/mutationPatch'

// oxlint-disable-next-line no-deprecated -- will fix in follow up PR
export {useClient} from '../core/hooks/useClient'
export {useDataset} from '../core/hooks/useDataset'
export {useDateTimeFormat, type UseDateTimeFormatOptions} from '../core/hooks/useDateTimeFormat'
export {useDialogStack} from '../core/hooks/useDialogStack'
export {
  type FormattedDuration,
  useFormattedDuration,
  type UseFormattedDurationOptions,
} from '../core/hooks/useFormattedDuration'
export {type GlobalCopyPasteElementHandler} from '../core/hooks/useGlobalCopyPasteElementHandler'
export {useListFormat, type UseListFormatOptions} from '../core/hooks/useListFormat'
export {type UseManageFavoriteProps} from '../core/hooks/useManageFavorite'
export {useNumberFormat, type UseNumberFormatOptions} from '../core/hooks/useNumberFormat'
export {useProjectId} from '../core/hooks/useProjectId'
export {type DocumentField, useReferringDocuments} from '../core/hooks/useReferringDocuments'
export {type RelativeTimeOptions} from '../core/hooks/useRelativeTime'
export {useSchema} from '../core/hooks/useSchema'
export {useTools} from '../core/hooks/useTools'
export {useWorkspaceSchemaId} from '../core/hooks/useWorkspaceSchemaId'
export {
  type ConnectedStatus,
  type ConnectingStatus,
  type ConnectionStatus,
  type ConnectionStatusStore,
  type ConnectionStatusStoreOptions,
  type ErrorStatus,
  type RetryingStatus,
} from '../core/store/connection-status/connection-status-store'
export {useGrantsStore} from '../core/store/datastores'
export {useSetImmediateValidation} from '../core/hooks/useSetImmediateValidation'
export {type SyncState} from '../core/hooks/useSyncState'
export {type TargetScopeIdOptions} from '../core/hooks/useTargetScopeId'
export {
  type FormattableMeasurementUnit,
  type UnitFormatter,
  useUnitFormatter,
  type UseUnitFormatterOptions,
} from '../core/hooks/useUnitFormatter'
export {
  type UserListWithPermissionsHookValue,
  type UserListWithPermissionsOptions,
  type UserWithPermission,
  useUserListWithPermissions,
} from '../core/hooks/useUserListWithPermissions'
export {type StudioLocaleResourceKeys} from '../core/i18n/bundles/studio'
export {defineLocale, removeUndefinedLocaleResources} from '../core/i18n/helpers'
export {type I18nNode} from '../core/i18n/hooks/useI18nText'
export {type LocaleDefinition} from '../core/i18n/types'
export {type PerspectiveNotWriteableReason} from '../core/perspective/isPerspectiveWriteable'
export {
  type PerspectiveContextValue,
  type PerspectiveStack,
  type ReleaseId,
  type ReleasesNavMenuItemPropsGetter,
  // oxlint-disable-next-line no-deprecated -- v6 exports it here, and v7 keeps type-only exports on their v6 entry
  type SelectedPerspective,
  type TargetPerspective,
} from '../core/perspective/types'
export {useGetDefaultPerspective} from '../core/perspective/useGetDefaultPerspective'
export {usePerspective} from '../core/perspective/usePerspective'
export {type FieldPresenceInnerProps, type FieldPresenceProps} from '../core/presence/FieldPresence'
export {type PresenceOverlayProps} from '../core/presence/overlay/PresenceOverlay'
export {type PresenceScopeProps} from '../core/presence/PresenceScope'
export {
  type FieldPresenceData,
  type FormNodePresence,
  type Rect,
  type RegionWithIntersectionDetails,
  type ReportedRegionWithRect,
} from '../core/presence/types'
export {type SanityDefaultPreviewProps} from '../core/preview/components/SanityDefaultPreview'
export {
  type DocumentPreviewStore,
  type DocumentPreviewStoreOptions,
  type ObserveForPreviewFn,
} from '../core/preview/documentPreviewStore'
export {
  type ApiConfig,
  type AvailabilityResponse,
  type DocumentAvailability,
  type DocumentStackAvailability,
  type DraftsModelDocumentAvailability,
  type FieldName,
  type Id,
  type InvalidationChannelEvent,
  type ObserveDocumentAvailabilityFn,
  type ObserveDocumentTypeFromIdFn,
  type ObservePathsFn,
  type PreparedSnapshot,
  type Previewable,
  type PreviewableType,
  type PreviewPath,
  type Selection,
} from '../core/preview/types'
export {useDocumentVersionTypeSortedList} from '../core/releases/hooks/useDocumentVersionTypeSortedList'
export {useOnlyHasVersions} from '../core/releases/hooks/useOnlyHasVersions'
export {RELEASE_DOCUMENT_TYPE} from '../core/releases/store/constants'
export {type VersionInfoDocumentStub} from '../core/releases/store/types'
export {getDocumentIsInPerspective} from '../core/releases/util/util'
export {
  type PartialIndexFieldPaths,
  type SearchFactoryOptions,
  type SearchOptions,
  type SearchSort,
  type SearchTerms,
} from '../core/search/common/types'
export {
  type SearchMachineContext,
  type SearchMachineEmitted,
  type SearchMachineEvent,
  type SearchMachineInput,
} from '../core/search/searchMachine'
export {
  type SearchMachineState,
  type UseSearchMachineOptions,
} from '../core/search/useSearchMachine'
export {type LegacyCallbackResult} from '../core/store/auth/legacy/types'
export {type MockAuthStoreOptions} from '../core/store/auth/mock/createMockAuthStore'
export {type OAuthCallbackResult} from '../core/store/auth/oauth/types'
export {
  type AuthProbeResult,
  type AuthState,
  type AuthStore,
  type HandleCallbackResult,
  type LoginComponentProps,
} from '../core/store/auth/types'
export {
  type BufferedDocumentEvent,
  type BufferedDocumentWrapper,
} from '../core/store/document/buffered-doc/createBufferedDocument'
export {
  type CommittedEvent,
  type DocumentMutationEvent,
  type DocumentRebaseEvent,
  type DocumentRemoteMutationEvent,
  type MutationPayload,
  type RemoteSnapshotEvent,
  type SnapshotEvent,
} from '../core/store/document/buffered-doc/types'
export {
  type CommitError,
  type DocumentVersion,
  type DocumentVersionEvent,
  type MutationResult,
  type Pair,
  type RemoteSnapshotVersionEvent,
  type WithVersion,
} from '../core/store/document/document-pair/checkoutPair'
export {type EditStateFor} from '../core/store/document/document-pair/editState'
export {
  type OperationError,
  type OperationSuccess,
} from '../core/store/document/document-pair/operationEvents'
export {
  type MapDocument,
  type Operation,
  type OperationArgs,
  type OperationImpl,
  type OperationsAPI,
} from '../core/store/document/document-pair/operations/types'
export {
  type DocumentStore,
  type DocumentStoreOptions,
  type QueryParams,
} from '../core/store/document/document-store'
export {type InitialValueOptions} from '../core/store/document/initialValue/initialValue'
export {
  type InitialValueErrorMsg,
  type InitialValueLoadingMsg,
  type InitialValueMsg,
  type InitialValueState,
  type InitialValueSuccessMsg,
} from '../core/store/document/initialValue/types'
export {type ListenQueryOptions, type ListenQueryParams} from '../core/store/document/listenQuery'
export {
  type DocumentPairPermissionsListener,
  type DocumentPairTarget,
  type IdPair,
  type MutationEvent,
  type PendingMutationsEvent,
} from '../core/store/document/types'
export {type WorkspacesContextValue} from '../core/studio/workspaces/WorkspacesContext'
export {type WorkspaceProviderProps} from '../core/studio/workspace'
export {type WorkspaceLike} from '../core/studio/workspaces/types'
export {type VisibleWorkspacesContextValue} from '../core/studio/workspaces/VisibleWorkspacesProvider'
export {
  type BaseEvent,
  type CreateDocumentVersionEvent,
  type CreateLiveDocumentEvent,
  type DeleteDocumentGroupEvent,
  type DeleteDocumentVersionEvent,
  type DocumentGroupEvent,
  type DocumentVersionEventType,
  type EditDocumentVersionEvent,
  type EventsStoreRevision,
  type HistoryClearedEvent,
  type PublishDocumentVersionEvent,
  type ScheduleDocumentVersionEvent,
  type UnpublishDocumentEvent,
  type UnscheduleDocumentVersionEvent,
  type UpdateLiveDocumentEvent,
  type EventsStore,
} from '../core/store/events/types'
export {type ValidateWorkspaceOptions} from '../core/studio/workspaces/validateWorkspaces'
export {type UserStoreOptions} from '../core/store/user/userStore'
export {type UserColorManagerProviderProps} from '../core/user-color/provider'
export {type UserColorManagerOptions} from '../core/user-color/manager'
export {type GrantsStoreOptions} from '../core/store/grants/grantsStore'
export {
  type TemplatePermissionsOptions,
  type TemplatePermissionsResult,
} from '../core/store/grants/templatePermissions'
export {
  type DocumentValuePermission,
  type EvaluationParams,
  type Grant,
  type GrantsStore,
  type PermissionCheckResult,
} from '../core/store/grants/types'
export {
  type DocumentRevision,
  type HistoryStore,
  type HistoryStoreOptions,
} from '../core/store/history/createHistoryStore'
export {type StudioDiagnosticsBridgeApi} from '../core/studio/diagnostics/StudioDiagnosticsBridge'
export {type StructureNodeIdValidationResult} from '../core/util/validateStructureNodeId'
export {type StoreRequestErrorHandler} from '../core/store/requestErrorHandler'
export {type Serializeable} from '../core/templates/resolve'
export {type SearchPopoverProps} from '../core/studio/components/navbar/search/components/SearchPopover'
export {
  type ListenerGate,
  type PauseWhileDocumentHiddenOptions,
} from '../core/store/listenerGate/listenerGate'
export {type PresenceStore} from '../core/store/presence/presence-store'
export {
  type DocumentPresence,
  type GlobalPresence,
  type PresenceLocation,
  type Session,
  type Status,
  type UserSessionPair,
} from '../core/store/presence/types'
export {type SearchContextValue} from '../core/studio/components/navbar/search/contexts/search/SearchContext'
export {
  type ProjectData,
  type ProjectDatasetData,
  type ProjectGrants,
  type ProjectOrganizationData,
  type ProjectStore,
} from '../core/store/project/types'
export {
  type ResourceCache,
  type ResourceCacheProviderProps,
} from '../core/store/ResourceCacheProvider'
export {type RequestFailureDiagnostics} from '../core/studio/requestErrors/diagnoseRequestFailure'
export {type RequestErrorChannel, type RequestErrorClaim} from '../core/studio/requestErrors/types'
export {useCurrentUser} from '../core/store/user/hooks'
export {type UserStore} from '../core/store/user/userStore'
export {type ReconnectListenerOptions} from '../core/util/reconnectListener'
export {
  type MatchWorkspaceOptions,
  type MatchWorkspaceResult,
} from '../core/studio/activeWorkspaceMatcher/matchWorkspace'
export {type AddonDatasetContextValue} from '../core/studio/addonDataset/types'
export {type ColorSchemeProviderProps, useColorSchemeValue} from '../core/studio/colorScheme'
export {
  defineSearchFilter,
  defineSearchFilterOperators,
  type SearchFilterDefinition,
} from '../core/studio/components/navbar/search/definitions/filters'
export {
  type PartialIndexSettings,
  type SearchPartialIndexSettings,
} from '../core/studio/components/navbar/search/hooks/useSearchMaxFieldDepth'
export {type SearchOperatorType} from '../core/studio/components/navbar/search/definitions/operators/defaultOperators'
export {
  defineSearchOperator,
  type I18nSearchOperatorDescriptionKey,
  type I18nSearchOperatorNameKey,
  type OperatorButtonValueComponentProps,
  type OperatorInputComponentProps,
  type SearchOperatorBase,
  type SearchOperatorBuilder,
  type SearchOperatorButtonValue,
  type SearchOperatorInput,
  type SearchOperatorParams,
  type SearchValueFormatterContext,
  type ValuelessSearchOperatorBuilder,
  type ValuelessSearchOperatorParams,
} from '../core/studio/components/navbar/search/definitions/operators/operatorTypes'
export {type PartialExcept} from '../core/util/PartialExcept'
export {type NavbarContextValue} from '../core/studio/StudioLayout'
export {type ToolLinkProps} from '../core/studio/components/navbar/tools/ToolLink'
export {
  type BaseOptions,
  type CopyOptions,
  type CopyPasteContextType,
  type DocumentMeta,
  type PasteOptions,
  type SanityClipboardItem,
} from '../core/studio/copyPaste/types'
export {
  type ManifestWorkspaceInput,
  type StudioWorkspaceManifest,
} from '../core/studio/manifest/types'
export {type LoadingTuple, type ReactHook} from '../core/util/createHookFromObservableFactory'
export {type StudioDiagnostics} from '../core/studio/diagnostics/gatherStudioDiagnostics'
export {type GenerateStudioManifestOptions} from '../core/studio/manifest/generateStudioManifest'
export {type StudioManifest} from '../core/studio/manifest/types'
// oxlint-disable-next-line no-deprecated -- will fix in follow up PR
export {renderStudio} from '../core/studio/renderStudio'
export {
  type RequestErrorReportOptions,
  type StudioErrorHandler,
} from '../core/studio/requestErrors/types'
export {
  type HexColor,
  type UserColor,
  type UserColorHue,
  type UserColorManager,
  type UserId,
} from '../core/user-color/types'
export {type StudioProps} from '../core/studio/Studio'
export {StudioLayout} from '../core/studio/StudioLayout'
export {type StudioProviderProps} from '../core/studio/StudioProvider'
export {useStudioErrorHandler} from '../core/studio/requestErrors/useStudioErrorHandler'
export {type UpsellDialogViewedInfo} from '../core/studio/upsell/__telemetry__/upsell.telemetry'
export {type InterpolationProp} from '../core/studio/upsell/upsellDescriptionSerializer/UpsellDescriptionSerializer'
export {useWorkspace} from '../core/studio/workspace'
export {
  type InitialValueTemplateItem,
  type ResolvedTemplate,
  type Template,
  type TemplateArrayFieldDefinition,
  type TemplateFieldDefinition,
  type TemplateItem,
  type TemplateParameter,
  type TemplateReferenceTarget,
  type TypeTarget,
} from '../core/templates/types'
// oxlint-disable-next-line no-deprecated -- exported as on v6, where it is already deprecated
export {buildLegacyTheme} from '../core/theme/_legacy/theme'
export {
  // oxlint-disable-next-line no-deprecated -- exported as on v6, where it is already deprecated
  type LegacyThemeProps,
  // oxlint-disable-next-line no-deprecated -- exported as on v6, where it is already deprecated
  type LegacyThemeTints,
} from '../core/theme/_legacy/types'
// oxlint-disable-next-line no-deprecated -- will fix in follow up PR
export {type StudioTheme, type StudioThemeColorSchemeKey} from '../core/theme/types'
export {
  type CollatedHit,
  type DraftId,
  type PublishedId,
  type SystemBundle,
  documentIdEquals,
  getDraftId,
  getPublishedId,
  getVersionFromId,
  getVersionId,
  isDraftId,
  isPublishedId,
  isVersionId,
  systemBundles,
} from '../core/util/draftUtils'
export {type DocumentVariantType, getDocumentVariantType} from '../core/util/getDocumentVariantType'
export {getReferencePaths} from '../core/util/getReferencePaths'
export {userHasRole} from '../core/util/userHasRole'
export {
  type VersionType,
  isDraftVersion,
  isPublishedVersion,
  isReleaseVersion,
  isVariantVersion,
  readVersionType,
} from '../core/util/versionsUtils'
export {type ValidateDocumentOptions, validateDocument} from '../core/validation'
export {type SystemVariant} from '../core/variants/types'
export {SANITY_VERSION} from '../core/version'
export {
  type ReconnectEvent,
  type ReleaseDocument,
  type ResetEvent,
  type SanityClient,
  type WelcomeBackEvent,
  type WelcomeEvent,
} from '@sanity/client'
export {type ImageUrlBuilder} from '@sanity/image-url'
export type * from '@sanity/types'
export * from './reexports/sanityTypes.runtime'
export {IntentButton} from '../core/components/IntentButton'
export {type CompactPreviewProps} from '../core/components/previews/general/CompactPreview'
export {
  type ErrorState,
  type LoadableState,
  type LoadedState,
  type LoadingState,
} from '../core/util/useLoadable'
export {type ErrorMessageProps} from '../core/studio/workspaceLoader/ErrorMessage'
export {
  type DefaultPreviewProps,
  DefaultPreview,
} from '../core/components/previews/general/DefaultPreview'
export {
  type EditReferenceLinkComponentProps,
  type EditReferenceOptions,
  type ReferenceInputOptions,
  type TemplateOption,
} from '../core/form/studio/contexts/ReferenceInputOptions'
export {type DocumentVersionSnapshots} from '../core/store/document/document-pair/snapshotPair'
export {type DocumentValuePermissionsOptions} from '../core/store/grants/documentValuePermissions'
export {type DocumentTypeResolveState} from '../core/store/document/hooks/useDocumentType'
export {type DocumentSyncState} from '../core/hooks/useDocumentSyncState'
export {
  type DetailPreviewProps,
  DetailPreview,
} from '../core/components/previews/general/DetailPreview'
export {type DocumentPreviewPresenceProps} from '../core/presence/DocumentPreviewPresence'
export {
  type DocumentPairPermissionsOptions,
  type DocumentPermission,
} from '../core/store/grants/documentPairPermissions'
export {
  type DocumentPairLoadedEvent,
  type DocumentRebaseTelemetryEvent,
  type DocumentStoreExtraOptions,
  type InitialSnapshotEvent,
  type LatencyReportEvent,
  type ListenerEvent,
  type MutationPerformanceEvent,
} from '../core/store/document/getPairListener'
export {type DocumentIdStack} from '../core/hooks/useDocumentIdStack'
export {
  type DocumentGroupInventoryHandle,
  type DocumentGroupInventoryProps,
} from '../core/documentGroupInventory/components/DocumentGroupInventory'
export {type DocumentGroupInventoryFeedbackActionProps} from '../core/documentGroupInventory/components/DocumentGroupInventoryFeedbackAction'
export {
  type DocumentGroupInventoryComponents,
  type DocumentGroupInventoryPerspectiveList,
  type DocumentGroupInventoryReferencePreviewLinkProps,
} from '../core/documentGroupInventory/types'
export {type DocumentChangeContextInstance} from '../core/field/diff/contexts/DocumentChangeContext'
export {type DiffVisitor} from '../core/field/diff/annotations/helpers'
export {
  type DiffTooltipProps,
  type DiffTooltipWithAnnotationsProps,
} from '../core/field/diff/components/DiffTooltip'
export {type DiffInspectWrapperProps} from '../core/field/diff/components/DiffInspectWrapper'
export {type DiffFromToProps} from '../core/field/diff/components/DiffFromTo'
export {
  type DiffErrorBoundaryProps,
  type DiffErrorBoundaryState,
} from '../core/field/diff/components/DiffErrorBoundary'
export {type DiffCardProps} from '../core/field/diff/components/DiffCard'
export {type DiagnosticsReportProps} from '../core/studio/components/navbar/resources/DiagnosticsReport'
export {type CreateWorkspaceFromConfigOptions} from '../core/config/resolveConfig'
export {type CreateReferenceOption} from '../core/form/inputs/ReferenceInput/types'
export {
  type CreatableTargetDocument,
  type TargetDocumentState,
} from '../core/hooks/useTargetDocumentState'
export {
  type CorsCheckResult,
  type CorsProbeOutcome,
  type WorkspacesProviderProps,
} from '../core/studio/workspaces/WorkspacesProvider'
export {
  type MediaPreviewProps,
  MediaPreview,
} from '../core/components/previews/general/MediaPreview'
export {type BlockImagePreviewProps} from '../core/components/previews/portableText/BlockImagePreview'
export {type ConnectionState} from '../core/hooks/useConnectionState'
export {type ConfigResolutionErrorOptions} from '../core/config/ConfigResolutionError'
export {type ConfigPropertyErrorOptions} from '../core/config/ConfigPropertyError'
export {
  type ConfigErrorClassification,
  type RequestErrorClassification,
} from '../core/studio/requestErrors/classify'
export {type CommitRequest} from '../core/store/document/buffered-doc/createObservableBufferedDocument'
export {type InlinePreviewProps} from '../core/components/previews/portableText/InlinePreview'
export {LinearProgress} from '../core/components/progress/LinearProgress'
export {StatusButton, type StatusButtonProps} from '../core/components/StatusButton'
export {UserAvatar, type UserAvatarProps} from '../core/components/userAvatar/UserAvatar'
export {type ChangeListProps} from '../core/field/diff/components/ChangeList'
export {type ChangeResolverProps} from '../core/field/diff/components/ChangeResolver'
export {
  ArrayOfObjectsFunctions,
  ArrayOfPrimitivesFunctions,
  ArrayOfObjectsItem,
  ArrayOfPrimitivesInput,
  ArrayOfPrimitivesItem,
  DateTimeInput,
  FileInput,
  ImageInput,
  ArrayOfObjectsInput,
  ObjectInput,
  ReferenceInput,
  SlugInput,
  StringInput,
} from '../core/form/publicLazy'
export {PatchEvent} from '../core/form/patch/PatchEvent'
export {type CardinalityOneRelease} from '../core/util/releaseUtils'
export {useFormBuilder} from '../core/form/useFormBuilder'
export {useTemplates} from '../core/hooks/useTemplates'
export {useDocumentVersions} from '../core/releases/hooks/useDocumentVersions'
export {createSchema} from '../core/schema/createSchema'
export {type AgentVersionDisplay} from '../core/store/agent/useAgentVersionDisplay'
export {useDocumentPreviewStore, useDocumentStore, usePresenceStore} from '../core/store/datastores'
export {type ActiveWorkspaceMatcherProps} from '../core/studio/activeWorkspaceMatcher/ActiveWorkspaceMatcher'
export {type ActiveWorkspaceMatcherContextValue} from '../core/studio/activeWorkspaceMatcher/ActiveWorkspaceMatcherContext'
export {useAddonDataset} from '../core/studio/addonDataset/useAddonDataset'
export {StudioNavbar} from '../core/studio/components/navbar/LazyStudioNavbar'
export {StudioLogo} from '../core/studio/components/navbar/StudioLogo'
export {ToolLink} from '../core/studio/components/navbar/tools/ToolLink'
export {CopyPasteProvider, useCopyPaste} from '../core/studio/copyPaste/CopyPasteProvider'
export {Studio} from '../core/studio/Studio'
export {StudioProvider} from '../core/studio/StudioProvider'

// <tombstones>
// Generated by tombstones/generate.mjs from tombstones/manifest.json — do not edit by hand.
// Type-only: every symbol is `export declare` / `export type … = never`. Nothing here may
// emit runtime JavaScript. See AGENTS.md ("Export tombstones (v7)").
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const ActiveWorkspaceMatcher: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const AddonDatasetProvider: never
// Code deleted in #16795: Studio no longer uses it internally.
/**
 * @deprecated Removed in v7. Delete the usage, or declare the type yourself: Studio no longer uses it, so its code was deleted.
 */
export type ArrayItemMetadata = never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const ArrayOfObjectOptionsInput: never
// Code deleted in #16794: Studio no longer uses it internally.
/**
 * @deprecated Removed in v7. Use `ArrayOfObjectsItem` from `sanity`, which works differently: it renders only item members (`member.kind === 'item'`), so render error members with `MemberItemError` from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`, only from code that is loaded lazily, or with your own UI.
 */
export declare const ArrayOfObjectsInputMember: never
// Code deleted in #16794: Studio no longer uses it internally.
/**
 * @deprecated Removed in v7. Use `ArrayOfObjectsItem` from `sanity`, which works differently: it renders one item member (`member.kind === 'item'`), so map over `members` yourself and render error members with `MemberItemError` from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`, only from code that is loaded lazily, or with your own UI.
 */
export declare const ArrayOfObjectsInputMembers: never
// Code deleted in #16794: Studio no longer uses it internally.
/**
 * @deprecated Removed in v7. Use `MemberItemProps` from `sanity`, which works differently: it types the props of `ArrayOfObjectsItem`, which takes one item `member` instead of a list of `members`.
 */
export type ArrayOfObjectsInputMembersProps = never
// Code deleted in #16794: Studio no longer uses it internally.
/**
 * @deprecated Removed in v7. Use `MemberItemProps` from `sanity`, which works differently: it types the props of `ArrayOfObjectsItem`, whose `member` is an item member only (`member.kind === 'item'`).
 */
export type ArrayOfObjectsMemberProps = never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const ArrayOfOptionsInput: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const ArrayOfPrimitiveOptionsInput: never
/**
 * @deprecated Removed in v7. Use `AuthConfig` from `sanity` instead: it types the workspace `auth` config key, which takes these options directly in place of `createAuthStore()`.
 */
export type AuthStoreOptions = never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const AutoCollapseMenu: never
// Code deleted in #16795: Studio no longer uses it internally.
/**
 * @deprecated Removed in v7. Use `DocumentAvailability` from `sanity` instead, as `DocumentAvailability['reason']`, which has the same values plus `'VERSION_DELETED'`.
 */
export type AvailabilityReason = never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const BetaBadge: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const BlockImagePreview: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const BlockPreview: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const BooleanInput: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const COMMENTS_INSPECTOR_NAME: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const CONNECTING: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const CONTENT_RELEASES_TIME_ZONE_SCOPE: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const CapabilityGate: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const ChangeBreadcrumb: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const ChangeConnectorRoot: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const ChangeFieldWrapper: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const ChangeIndicator: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const ChangeIndicatorsTracker: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const ChangeList: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const ChangeResolver: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const ChangeTitleSegment: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const ChangesError: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const Chip: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const CircularProgress: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const CollapseMenu: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const CollapseMenuButton: never
// Code deleted in #16795: Studio no longer uses it internally.
/**
 * @deprecated Removed in v7. Use `ColorSchemeProvider` from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver` instead, which works on v6 and v7: it takes the same props, but keep passing `scheme`, or it manages the scheme itself.
 */
export declare const ColorSchemeCustomProvider: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const ColorSchemeLocalStorageProvider: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver`. This export is `@internal` and can change or disappear in any release.
 */
export declare const ColorSchemeProvider: never
// Code deleted in #13545: remove legacy timeline path and beta.eventsAPI.documents option.
/**
 * @deprecated Removed in v7. Use `EventsStore` from `sanity`, which works differently: it holds the document history as events, and `useEventsStore` from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy` returns it, only from code that is loaded lazily. See "Rewrite code that uses removed exports" at https://www.sanity.io/docs/help/v6-to-v7.
 */
export type CombinedDocument = never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const CommandList: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const CommentDeleteDialog: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const CommentDisabledIcon: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const CommentInlineHighlightSpan: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const CommentInput: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const CommentsAuthoringPathProvider: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const CommentsEnabledProvider: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const CommentsEnabledProviderV2: never
// Code deleted in #16890: Studio no longer uses it internally.
/**
 * @deprecated Removed in v7. Use `CommentsIntentContext` from `sanity/_singletons` instead: render `<CommentsIntentContext.Provider value={getIntent}>` in place of `<CommentsIntentProvider getIntent={getIntent}>`.
 */
export declare const CommentsIntentProvider: never
// Code deleted in #16890: Studio no longer uses it internally.
/**
 * @deprecated Removed in v7. Use `CommentIntentGetter` from `sanity` instead to type the getter, which you pass as the `value` of `CommentsIntentContext` from `sanity/_singletons`.
 */
export type CommentsIntentProviderProps = never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const CommentsList: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const CommentsProvider: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const CommentsProviderV2: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const CommentsSelectedPathProvider: never
// Code deleted in #16795: Studio no longer uses it internally.
/**
 * @deprecated Removed in v7. Delete the usage, or declare the type yourself: Studio no longer uses it, so its code was deleted.
 */
export type CommitFunction = never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const CompactPreview: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const ConcreteRuleClass: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const ConfigErrorGate: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const ConfigPropertyError: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const ConfigResolutionError: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver`. This export is `@internal` and can change or disappear in any release.
 */
export declare const ContextMenuButton: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver`. This export is `@internal` and can change or disappear in any release.
 */
export declare const CorsOriginErrorScreen: never
/**
 * @deprecated Removed in v7. Use `AuthConfig` from `sanity` instead: it types the workspace `auth` config key, which takes these options directly in place of `createAuthStore()`.
 */
export type CreateAuthStoreOptions = never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const CreateReferenceButton: never
// Code deleted in #16297: Studio never read it.
/**
 * @deprecated Removed in v7. Use `ReferenceFilterResolver` from `sanity` instead: Studio never read the cross-dataset version.
 */
export type CrossDatasetReferenceFilterResolver = never
// Code deleted in #16297: Studio never read it.
/**
 * @deprecated Removed in v7. Use `ReferenceFilterSearchOptions` from `sanity` instead: Studio never read the cross-dataset version.
 */
export type CrossDatasetReferenceFilterSearchOptions = never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const CrossDatasetReferenceInput: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const CrossDatasetReferencePreview: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const DEFAULT_ANNOTATIONS: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const DEFAULT_BLOCK_STYLES: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const DEFAULT_DECORATORS: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const DEFAULT_LIST_TYPES: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const DEFAULT_MAX_RECURSION_DEPTH: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver`. This export is `@internal` and can change or disappear in any release.
 */
export declare const DEFAULT_STUDIO_CLIENT_OPTIONS: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const DEFAULT_VARIANT_TYPE_KEY: never
/**
 * @deprecated Moved to `@sanity/client/csm`. Import `{DRAFTS_FOLDER}` from `@sanity/client/csm` instead of `sanity`.
 */
export declare const DRAFTS_FOLDER: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const DashboardLink: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const DateInput: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const Delay: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const DiagnosticsReport: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const DiffCard: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const DiffErrorBoundary: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const DiffFromTo: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const DiffInspectWrapper: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const DiffString: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const DiffStringSegment: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const DiffTooltip: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const DivergencesProvider: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const DocumentGroupInventory: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const DocumentGroupInventoryFeedbackAction: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const DocumentPreviewPresence: never
// Code deleted in #13545: remove legacy timeline path and beta.eventsAPI.documents option.
/**
 * @deprecated Removed in v7. Use `EventsStore` from `sanity`, which works differently: it holds the document history as events, and `useEventsStore` from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy` returns it, only from code that is loaded lazily. See "Rewrite code that uses removed exports" at https://www.sanity.io/docs/help/v6-to-v7.
 */
export type DocumentRemoteMutationVersionEvent = never
// Code deleted in #16916: remove DocumentStatus, DocumentStatusIndicator and useDocumentVersionInfo from the sanity exports.
/**
 * @deprecated Removed in v7. Use `DocumentVersionsStatus` from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`, which works differently: it takes the document's published ID as `documentGroupId` and loads the versions itself, instead of taking `draft`, `published` and `versions`. Import it only from code that is loaded lazily. See "Rewrite code that uses removed exports" at https://www.sanity.io/docs/help/v6-to-v7.
 */
export declare const DocumentStatus: never
// Code deleted in #16916: remove DocumentStatus, DocumentStatusIndicator and useDocumentVersionInfo from the sanity exports.
/**
 * @deprecated Removed in v7. Use `DocumentVersionsStatusIndicator` from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`, which works differently: it takes every version of the document in one `documentVersions` array, such as the `versions` of `useDocumentVersions` from `sanity`, instead of `draft`, `published` and `versions`. Import it only from code that is loaded lazily. See "Rewrite code that uses removed exports" at https://www.sanity.io/docs/help/v6-to-v7.
 */
export declare const DocumentStatusIndicator: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const DocumentVersionIcons: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const DocumentVersionsStatus: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const DocumentVersionsStatusIndicator: never
// Code deleted in #16235: remove unstable_observePathsDocumentPair.
/**
 * @deprecated Removed in v7. Use `useDocumentPreviewStore` from `sanity`, which works differently: the store's `unstable_observePathsDocumentPair` that returned this type is gone, so combine its `observeDocumentPairAvailability` and `observePaths` to observe the draft and published values.
 */
export type DraftsModelDocument = never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const EMPTY_ARRAY: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const EMPTY_OBJECT: never
// Code deleted in #16702: remove legacy scheduled publishing.
/**
 * @deprecated Removed in v7. There is no replacement: legacy scheduled publishing is the `@sanity/scheduled-publishing` plugin now, and the plugin does not export its form.
 */
export declare const EditScheduleForm: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const EmailInput: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const ErrorActions: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const ErrorMessage: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const Event: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const EventsProvider: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const FallbackDiff: never
/**
 * @deprecated Moved to `sanity/_singletons`. Import `{FeedbackContext}` from `sanity/_singletons` instead of `sanity`.
 */
export declare const FeedbackContext: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const FeedbackDialog: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const FieldActionMenu: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const FieldActionsProvider: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const FieldActionsResolver: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const FieldChange: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const FieldPresence: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const FieldPresenceInner: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const FieldPresenceWithOverlay: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const Filters: never
// Code deleted in #16795: Studio no longer uses it internally.
/**
 * @deprecated Removed in v7. Delete the usage, or declare the type yourself: Studio no longer uses it, so its code was deleted.
 */
export type FormBuilderComponentResolverContext = never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const FormCallbacksProvider: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const FormCell: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const FormContainer: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const FormField: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const FormFieldHeaderText: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const FormFieldSet: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const FormFieldStatus: never
// Code deleted in #16794: Studio no longer uses it internally.
/**
 * @deprecated Removed in v7. Delete the usage, or declare the type yourself: Studio no longer uses it, so its code was deleted.
 */
export type FormFieldValidation = never
// Code deleted in #16794: Studio no longer uses it internally.
/**
 * @deprecated Removed in v7. Delete the usage, or declare the type yourself: Studio no longer uses it, so its code was deleted.
 */
export type FormFieldValidationError = never
// Code deleted in #16794: Studio no longer uses it internally.
/**
 * @deprecated Removed in v7. Delete the usage, or declare the type yourself: Studio no longer uses it, so its code was deleted.
 */
export type FormFieldValidationInfo = never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const FormFieldValidationStatus: never
// Code deleted in #16794: Studio no longer uses it internally.
/**
 * @deprecated Removed in v7. Delete the usage, or declare the type yourself: Studio no longer uses it, so its code was deleted.
 */
export type FormFieldValidationWarning = never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const FormInput: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const FormProvider: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const FormRow: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const FormValueProvider: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const FromTo: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const FromToArrow: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const GetFormValueProvider: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const GetHookCollectionState: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const GroupChange: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const HoveredFieldProvider: never
// Code deleted in #16795: Studio no longer uses it internally.
/**
 * @deprecated Removed in v7. Use `useToast` from `@sanity/ui/toast`, which works differently: it is a hook, so call it in the component and use the `push` it returns instead of a ref.
 */
export declare const ImperativeToast: never
/**
 * @deprecated Moved to `sanity/i18n`. Import `{ImplicitLocaleResourceBundle}` from `sanity/i18n` instead of `sanity`.
 */
export type ImplicitLocaleResourceBundle = never
/**
 * @deprecated Moved to `sanity/i18n`. Import `{InlineCode}` from `sanity/i18n` instead of `sanity`.
 */
export declare const InlineCode: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const InlinePreview: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver`. This export is `@internal` and can change or disappear in any release.
 */
export declare const InsufficientPermissionsMessage: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const IsLastPaneProvider: never
// Code deleted in #16109: remove the deprecated legacy key-value store.
/**
 * @deprecated Removed in v7. There is no replacement: the legacy key-value store is gone, so store the values yourself. See "Rewrite code that uses removed exports" at https://www.sanity.io/docs/help/v6-to-v7.
 */
export type KeyValueStore = never
// Code deleted in #16109: remove the deprecated legacy key-value store.
/**
 * @deprecated Removed in v7. There is no replacement: the legacy key-value store is gone, so store the values yourself. See "Rewrite code that uses removed exports" at https://www.sanity.io/docs/help/v6-to-v7.
 */
export type KeyValueStoreValue = never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const LATEST: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const LISTENER_PAUSE_GRACE_PERIOD: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const LegacyLayerProvider: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const LiveManifestRegisterProvider: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver`. This export is `@internal` and can change or disappear in any release.
 */
export declare const LoadingBlock: never
/**
 * @deprecated Moved to `sanity/i18n`. Import `{Locale}` from `sanity/i18n` instead of `sanity`.
 */
export type Locale = never
/**
 * @deprecated Moved to `sanity/i18n`. Import `{LocaleConfigContext}` from `sanity/i18n` instead of `sanity`.
 */
export type LocaleConfigContext = never
/**
 * @deprecated Moved to `sanity/i18n`. Import `{LocaleNestedResource}` from `sanity/i18n` instead of `sanity`.
 */
export type LocaleNestedResource = never
/**
 * @deprecated Moved to `sanity/i18n`. Import `{LocalePluginOptions}` from `sanity/i18n` instead of `sanity`.
 */
export type LocalePluginOptions = never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const LocaleProvider: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const LocaleProviderBase: never
/**
 * @deprecated Moved to `sanity/i18n`. Import `{LocaleResourceBundle}` from `sanity/i18n` instead of `sanity`.
 */
export type LocaleResourceBundle = never
/**
 * @deprecated Moved to `sanity/i18n`. Import `{LocaleResourceKey}` from `sanity/i18n` instead of `sanity`.
 */
export type LocaleResourceKey = never
/**
 * @deprecated Moved to `sanity/i18n`. Import `{LocaleResourceRecord}` from `sanity/i18n` instead of `sanity`.
 */
export type LocaleResourceRecord = never
/**
 * @deprecated Moved to `sanity/i18n`. Import `{LocaleSource}` from `sanity/i18n` instead of `sanity`.
 */
export type LocaleSource = never
/**
 * @deprecated Moved to `sanity/i18n`. Import `{LocaleWeekInfo}` from `sanity/i18n` instead of `sanity`.
 */
export type LocaleWeekInfo = never
/**
 * @deprecated Moved to `sanity/i18n`. Import `{LocalesBundlesOption}` from `sanity/i18n` instead of `sanity`.
 */
export type LocalesBundlesOption = never
/**
 * @deprecated Moved to `sanity/i18n`. Import `{LocalesOption}` from `sanity/i18n` instead of `sanity`.
 */
export type LocalesOption = never
// Code deleted in #16795: Studio no longer uses it internally.
/**
 * @deprecated Removed in v7. Delete the usage, or declare the type yourself: Studio no longer uses it, so its code was deleted.
 */
export type Location = never
/**
 * @deprecated Moved to `@sanity/types`. Import `{MEDIA_LIBRARY_ASSET_ASPECT_TYPE_NAME}` from `@sanity/types` instead of `sanity`.
 */
export declare const MEDIA_LIBRARY_ASSET_ASPECT_TYPE_NAME: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const MemberField: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const MemberFieldError: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const MemberFieldSet: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const MemberItemError: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const MetaInfo: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const NoChanges: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const NumberInput: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const ObjectInputMember: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const ObjectInputMembers: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const ObjectMembers: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const PUBLISHED: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const ParseErrorsProvider: never
// Code deleted in #13545: remove legacy timeline path and beta.eventsAPI.documents option.
/**
 * @deprecated Removed in v7. Use `EventsStore` from `sanity`, which works differently: it holds the document history as events, and `useEventsStore` from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy` returns it, only from code that is loaded lazily. See "Rewrite code that uses removed exports" at https://www.sanity.io/docs/help/v6-to-v7.
 */
export type ParsedTimeRef = never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver`. This export is `@internal` and can change or disappear in any release.
 */
export declare const PerspectiveProvider: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const PopoverDialog: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const PortalBoundaryProvider: never
// Code deleted in #16795: Studio no longer uses it internally.
/**
 * @deprecated Removed in v7. Delete the usage, or declare the type yourself: Studio no longer uses it, so its code was deleted.
 */
export type Position = never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const PresenceOverlay: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const PresenceScope: never
// Code deleted in #16795: Studio no longer uses it internally.
/**
 * @deprecated Removed in v7. Delete the usage, or declare the type yourself: Studio no longer uses it, so its code was deleted.
 */
export type PresentUser = never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const Preview: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const PreviewCard: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const PreviewLoader: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const RELEASES_INTENT: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver`. This export is `@internal` and can change or disappear in any release.
 */
export declare const RELEASES_STUDIO_CLIENT_OPTIONS: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const RESOLVE_INITIAL_VALUE_TIMEOUT_MS: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const ReferenceAutocomplete: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const ReferenceInputOptionsProvider: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const ReferenceInputPreviewCard: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const RelativeTime: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const ReleaseAvatar: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver`. This export is `@internal` and can change or disappear in any release.
 */
export declare const ReleaseAvatarIcon: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const ReleaseTitle: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const ReleasesNav: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const RequestErrorDialog: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const Resizable: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const ResourceCacheProvider: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const RevertChangesButton: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const RevertChangesConfirmDialog: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const SANITY_PATCH_TYPE: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const SanityDefaultPreview: never
// Code deleted in #16702: remove legacy scheduled publishing.
/**
 * @deprecated Removed in v7. Use `ScheduleAction` from `@sanity/scheduled-publishing` instead: legacy scheduled publishing is that plugin now, so install it and add `scheduledPublishing()` to `plugins`.
 */
export declare const ScheduleAction: never
// Code deleted in #16702: remove legacy scheduled publishing.
/**
 * @deprecated Removed in v7. Use `ScheduledBadge` from `@sanity/scheduled-publishing` instead: legacy scheduled publishing is that plugin now, so install it and add `scheduledPublishing()` to `plugins`.
 */
export declare const ScheduledBadge: never
// Code deleted in #16702: remove legacy scheduled publishing.
/**
 * @deprecated Removed in v7. Use `ScheduledPublishingPluginOptions` from `@sanity/scheduled-publishing` instead: legacy scheduled publishing is that plugin now, so pass the options to `scheduledPublishing()` in `plugins` rather than to the workspace's `scheduledPublishing` option.
 */
export type ScheduledPublishingPluginOptions = never
// Code deleted in #16702: remove legacy scheduled publishing.
/**
 * @deprecated Removed in v7. Delete the usage: it held Studio state for legacy scheduled publishing, which is the `@sanity/scheduled-publishing` plugin now.
 */
export declare const SchedulesContext: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/cli`. Import `{SchemaError}` from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/cli` instead of `sanity`. This export is `@internal` and can change or disappear in any release.
 */
export declare const SchemaError: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const ScrollContainer: never
// Code deleted in #16795: Studio no longer uses it internally.
/**
 * @deprecated Removed in v7. Delete the usage: reading `ScrollContext` from `sanity/_singletons` with `useContext` gives the value its type.
 */
export type ScrollContextValue = never
// Code deleted in #16795: Studio no longer uses it internally.
/**
 * @deprecated Removed in v7. Delete the usage: type the handler as `(event: Event) => void`.
 */
export type ScrollEventHandler = never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const SearchButton: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const SearchDialog: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const SearchHeader: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const SearchPopover: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const SearchProvider: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const SearchResultItemPreview: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const SelectInput: never
// Code deleted in #13545: remove legacy timeline path and beta.eventsAPI.documents option.
/**
 * @deprecated Removed in v7. Use `EventsStore` from `sanity`, which works differently: it holds the document history as events, and `useEventsStore` from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy` returns it, only from code that is loaded lazily. See "Rewrite code that uses removed exports" at https://www.sanity.io/docs/help/v6-to-v7.
 */
export type SelectionState = never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const SingleDocReleaseProvider: never
/**
 * @deprecated Removed in v7. Delete the usage, or declare the type yourself: Studio no longer uses it, so its code was deleted.
 */
export type Size = never
// Code deleted in #17028: remove workspace sources.
/**
 * @deprecated Removed in v7. Use `Workspace` from `sanity` instead: each workspace is a single source now, with the same properties.
 */
export type Source = never
/**
 * @deprecated Removed in v7. Use `WorkspaceClientOptions` from `sanity` instead, the same options under the workspace's name. `Parameters<Workspace['getClient']>[0]` names the same type on v6 and v7.
 */
export type SourceClientOptions = never
// Code deleted in #17028: remove workspace sources.
/**
 * @deprecated Removed in v7. Use `WorkspaceOptions` from `sanity` instead: its options are part of the workspace options now.
 */
export type SourceOptions = never
// Code deleted in #17028: remove workspace sources.
/**
 * @deprecated Removed in v7. Delete the usage: it already needed an enclosing workspace on v6, and each workspace is a single source now. To provide another workspace, use `WorkspaceProvider` from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`, only from code that is loaded lazily.
 */
export declare const SourceProvider: never
// Code deleted in #17028: remove workspace sources.
/**
 * @deprecated Removed in v7. Delete the usage with the `SourceProvider` wrapper: each workspace is a single source now. To type the props of `WorkspaceProvider`, use `WorkspaceProviderProps` from `sanity`.
 */
export type SourceProviderProps = never
/**
 * @deprecated Moved to `sanity/i18n`. Import `{StaticLocaleResourceBundle}` from `sanity/i18n` instead of `sanity`.
 */
export type StaticLocaleResourceBundle = never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const StudioAnnouncementsCard: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const StudioAnnouncementsDialog: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const StudioDiagnosticsBridge: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const StudioFeedbackDialog: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const StudioFeedbackProvider: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const StudioLayoutComponent: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const StudioToolMenu: never
/**
 * @deprecated Moved to `sanity/i18n`. Import `{TFunction}` from `sanity/i18n` instead of `sanity`.
 */
export type TFunction = never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const TIMELINE_ITEM_I18N_KEY_MAPPING: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const TagsArrayInput: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const TelephoneInput: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const TemplatePreview: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const TextInput: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver`. This export is `@internal` and can change or disappear in any release.
 */
export declare const TextWithTone: never
// Code deleted in #16795: Studio no longer uses it internally.
/**
 * @deprecated Removed in v7. Use `RelativeTimeOptions` from `sanity`, which works differently: its `agoSuffix` option is called `useTemporalPhrase`.
 */
export type TimeAgoOpts = never
// Code deleted in #13545: remove legacy timeline path and beta.eventsAPI.documents option.
/**
 * @deprecated Removed in v7. Use `useEventsStore` from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`, which works differently: document history always comes from the events API, as `events` with `loading` and `loadMoreEvents`, instead of timeline chunks. Import it only from code that is loaded lazily, and type it with `EventsStore` from `sanity`. See "Rewrite code that uses removed exports" at https://www.sanity.io/docs/help/v6-to-v7.
 */
export declare const Timeline: never
// Code deleted in #13545: remove legacy timeline path and beta.eventsAPI.documents option.
/**
 * @deprecated Removed in v7. Use `useEventsStore` from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`, which works differently: document history always comes from the events API, as `events` with `loading` and `loadMoreEvents`, instead of timeline chunks. Import it only from code that is loaded lazily, and type it with `EventsStore` from `sanity`. See "Rewrite code that uses removed exports" at https://www.sanity.io/docs/help/v6-to-v7.
 */
export declare const TimelineController: never
// Code deleted in #13545: remove legacy timeline path and beta.eventsAPI.documents option.
/**
 * @deprecated Removed in v7. Use `EventsStore` from `sanity`, which works differently: it holds the document history as events, and `useEventsStore` from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy` returns it, only from code that is loaded lazily. See "Rewrite code that uses removed exports" at https://www.sanity.io/docs/help/v6-to-v7.
 */
export type TimelineControllerOptions = never
// Code deleted in #13545: remove legacy timeline path and beta.eventsAPI.documents option.
/**
 * @deprecated Removed in v7. Use `EventsStore` from `sanity`, which works differently: it holds the document history as events, and `useEventsStore` from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy` returns it, only from code that is loaded lazily. See "Rewrite code that uses removed exports" at https://www.sanity.io/docs/help/v6-to-v7.
 */
export type TimelineOptions = never
// Code deleted in #13545: remove legacy timeline path and beta.eventsAPI.documents option.
/**
 * @deprecated Removed in v7. Use `EventsStore` from `sanity`, which works differently: it holds the document history as events, and `useEventsStore` from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy` returns it, only from code that is loaded lazily. See "Rewrite code that uses removed exports" at https://www.sanity.io/docs/help/v6-to-v7.
 */
export type TimelineState = never
// Code deleted in #13545: remove legacy timeline path and beta.eventsAPI.documents option.
/**
 * @deprecated Removed in v7. Use `EventsStore` from `sanity`, which works differently: it holds the document history as events, and `useEventsStore` from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy` returns it, only from code that is loaded lazily. See "Rewrite code that uses removed exports" at https://www.sanity.io/docs/help/v6-to-v7.
 */
export type TimelineStore = never
// Code deleted in #16795: Studio no longer uses it internally.
/**
 * @deprecated Removed in v7. Use `ToastParams` from `@sanity/ui/toast` instead.
 */
export type ToastParams = never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const TooltipOfDisabled: never
// Code deleted in #13545: remove legacy timeline path and beta.eventsAPI.documents option.
/**
 * @deprecated Removed in v7. Use `EventsStore` from `sanity`, which works differently: it holds the document history as events, and `useEventsStore` from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy` returns it, only from code that is loaded lazily. `sanity/migrate` exports an unrelated `Transaction` for migrations. See "Rewrite code that uses removed exports" at https://www.sanity.io/docs/help/v6-to-v7.
 */
export type Transaction = never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const TransformPatches: never
/**
 * @deprecated Moved to `sanity/i18n`. Import `{Translate}` from `sanity/i18n` instead of `sanity`.
 */
export declare const Translate: never
/**
 * @deprecated Moved to `sanity/i18n`. Import `{TranslateComponentMap}` from `sanity/i18n` instead of `sanity`.
 */
export type TranslateComponentMap = never
/**
 * @deprecated Moved to `sanity/i18n`. Import `{TranslationProps}` from `sanity/i18n` instead of `sanity`.
 */
export type TranslationProps = never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const UniversalArrayInput: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const UpdateReadOnlyPlugin: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const UpsellDescriptionSerializer: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const UpsellDialogDismissed: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const UpsellDialogLearnMoreCtaClicked: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const UpsellDialogUpgradeCtaClicked: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const UpsellDialogViewed: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const UrlInput: never
// Code deleted in #16795: Studio no longer uses it internally.
/**
 * @deprecated Removed in v7. Delete the usage, or declare the type yourself: Studio no longer uses it, so its code was deleted.
 */
export type UseFeedbackReturn = never
// Code deleted in #16795: Studio no longer uses it internally.
/**
 * @deprecated Removed in v7. Delete the usage, or declare the type yourself: Studio no longer uses it, so its code was deleted.
 */
export type UseInStudioFeedbackReturn = never
/**
 * @deprecated Moved to `sanity/i18n`. Import `{UseTranslationOptions}` from `sanity/i18n` instead of `sanity`.
 */
export type UseTranslationOptions = never
/**
 * @deprecated Moved to `sanity/i18n`. Import `{UseTranslationResponse}` from `sanity/i18n` instead of `sanity`.
 */
export type UseTranslationResponse = never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const UserColorManagerProvider: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver`. This export is `@internal` and can change or disappear in any release.
 */
export declare const VARIANTS_STUDIO_CLIENT_OPTIONS: never
/**
 * @deprecated Moved to `@sanity/client/csm`. Import `{VERSION_FOLDER}` from `@sanity/client/csm` instead of `sanity`.
 */
export declare const VERSION_FOLDER: never
// Code deleted in #16890: Studio no longer uses it internally.
/**
 * @deprecated Removed in v7. Delete the usage, or declare the type yourself: Studio no longer uses it, so its code was deleted.
 */
export type ValidationLocaleResourceKeys = never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const ValueError: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const VersionChip: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const VersionInlineBadge: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const VirtualizerScrollInstanceProvider: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const VisibleWorkspacesProvider: never
// Code deleted in #16297: Studio never read it.
/**
 * @deprecated Removed in v7. Use `CrossDatasetReferenceValue` from `sanity` instead, which has an optional `_weak`.
 */
export type WeakCrossDatasetReferenceValue = never
// Code deleted in #16512: remove WithReferringDocuments and hook-collection exports.
/**
 * @deprecated Removed in v7. Use the `useReferringDocuments` hook from `sanity`, which works differently: it returns `{isLoading, referringDocuments}` instead of rendering children, and only `_id` and `_type` unless you pass `[]` as its second argument. See "Rewrite code that uses removed exports" at https://www.sanity.io/docs/help/v6-to-v7.
 */
export declare const WithReferringDocuments: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const WorkspaceLoader: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const WorkspaceProvider: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const WorkspacesProvider: never
// Code deleted in #16795: Studio no longer uses it internally.
/**
 * @deprecated Removed in v7. Delete the usage: it only provided the defaults `ZIndexContext` already has.
 */
export declare const ZIndexProvider: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const _createAuthStore: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const _isCustomDocumentTypeDefinition: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const _isSanityDocumentTypeDefinition: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const _isType: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const asLoadable: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const buildCommentRangeDecorations: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const buildRangeDecorationSelectionsFromComments: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const buildTextSelectionFromFragment: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const catchWithCount: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver`. This export is `@internal` and can change or disappear in any release.
 */
export declare const checkoutPair: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const classifyConfigError: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const classifyRequestError: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver`. This export is `@internal` and can change or disappear in any release.
 */
export declare const collate: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const compileFieldPath: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const connectionState: never
// Superseded in #16046: remove the createAuthStore export.
/**
 * @deprecated Removed in v7. Use the workspace `auth` config key instead: pass it the same options directly, without `projectId` and `dataset`.
 */
export declare const createAuthStore: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const createBufferedDocument: never
// Code deleted in #16633: move config and schema tooling to internals and remove createConfig and createPlugin.
/**
 * @deprecated Removed in v7. Use `defineConfig` from `sanity` instead: `export default defineConfig({…})`.
 */
export declare const createConfig: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const createConnectionStatusStore: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/cli`. Import `{createDefaultIcon}` from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/cli` instead of `sanity`. This export is `@internal` and can change or disappear in any release.
 */
export declare const createDefaultIcon: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const createDocumentPreviewStore: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const createDocumentStore: never
// Code deleted in #16795: Studio no longer uses it internally.
/**
 * @deprecated Removed in v7. Use `getDraftId` from `sanity` instead: copy the document with `_id: getDraftId(document._id)`.
 */
export declare const createDraftFrom: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const createGrantsStore: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const createHistoryStore: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver`. This export is `@internal` and can change or disappear in any release.
 */
export declare const createHookFromObservableFactory: never
// Code deleted in #16109: remove the deprecated legacy key-value store.
/**
 * @deprecated Removed in v7. There is no replacement: the legacy key-value store is gone, so store the values yourself. See "Rewrite code that uses removed exports" at https://www.sanity.io/docs/help/v6-to-v7.
 */
export declare const createKeyValueStore: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const createMockAuthStore: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const createObservableBufferedDocument: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const createPatchChannel: never
// Code deleted in #16633: move config and schema tooling to internals and remove createConfig and createPlugin.
/**
 * @deprecated Removed in v7. Use `definePlugin` from `sanity` instead: `export const myPlugin = definePlugin((options) => ({…}))`.
 */
export declare const createPlugin: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const createPresenceStore: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const createProjectStore: never
// Code deleted in #16795: Studio no longer uses it internally.
/**
 * @deprecated Removed in v7. Use `getPublishedId` from `sanity` instead: copy the document with `_id: getPublishedId(document._id)`.
 */
export declare const createPublishedFrom: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const createRequestErrorChannel: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const createSWR: never
/**
 * @deprecated Moved to `sanity/media-library`. Import `{createSanityMediaLibraryFileSource}` from `sanity/media-library` instead of `sanity`.
 */
export declare const createSanityMediaLibraryFileSource: never
/**
 * @deprecated Moved to `sanity/media-library`. Import `{createSanityMediaLibraryImageSource}` from `sanity/media-library` instead of `sanity`.
 */
export declare const createSanityMediaLibraryImageSource: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver`. This export is `@internal` and can change or disappear in any release.
 */
export declare const createSearch: never
// Code deleted in #17028: remove workspace sources.
/**
 * @deprecated Removed in v7. Use `createWorkspaceFromConfig` from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy` instead, only from code that is loaded lazily: it takes the same options and returns the workspace, which is its single source now.
 */
export declare const createSourceFromConfig: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const createUserColorManager: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const createUserStore: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const createWorkspaceFromConfig: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const decodePath: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver`. This export is `@internal` and can change or disappear in any release.
 */
export declare const defaultLocale: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const defaultRenderAnnotation: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const defaultRenderBlock: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const defaultRenderField: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const defaultRenderInlineBlock: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const defaultRenderInput: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const defaultRenderItem: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const defaultRenderPreview: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const defaultTemplateForType: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const defaultTemplatesForSchema: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const defaultTheme: never
/**
 * @deprecated Moved to `sanity/i18n`. Import `{defineLocaleResourceBundle}` from `sanity/i18n` instead of `sanity`.
 */
export declare const defineLocaleResourceBundle: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver`. This export is `@internal` and can change or disappear in any release.
 */
export declare const defineLocalesResources: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const defineSearchMachine: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const deriveDocumentSyncState: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const documentFieldActionsReducer: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const editState: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const emitOperation: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const emptyValuesByType: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const encodePath: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const encodeVariantLinkParam: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const escapeField: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const evaluateWorkspaceHidden: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const fieldNeedsEscape: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const filterVariantsForSearch: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const findIndex: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const flattenConfig: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const formatRelativeLocale: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const formatRelativeLocalePublishDate: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const fromMutationPatches: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/cli`. Import `{generateStudioManifest}` from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/cli` instead of `sanity`. This export is `@internal` and can change or disappear in any release.
 */
export declare const generateStudioManifest: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const getAnnotationAtPath: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const getAnnotationColor: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const getApiErrorCode: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const getCalendarLabels: never
/**
 * @deprecated Removed in v7. Use `getConfigContextFromWorkspace` from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy` instead, only from code that is loaded lazily: pass it the workspace in place of the source, and it returns the same `ConfigContext`.
 */
export declare const getConfigContextFromSource: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const getCreatableVariantTarget: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver`. This export is `@internal` and can change or disappear in any release.
 */
export declare const getDefaultVariant: never
// Code deleted in #16794: Studio no longer uses it internally.
/**
 * @deprecated Removed in v7. There is no replacement: Studio no longer uses it, so its code was deleted. See "Rewrite code that uses removed exports" at https://www.sanity.io/docs/help/v6-to-v7.
 */
export declare const getDiffAtPath: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const getDocumentIdForCanvasLink: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const getDocumentPairPermissions: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const getDocumentValuePermissions: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const getDocumentVersionType: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const getDocumentVersionVariantId: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const getErrorMessage: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const getExpandOperations: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver`. This export is `@internal` and can change or disappear in any release.
 */
export declare const getIdPair: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const getInitialValueStream: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const getItemKey: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const getItemKeySegment: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const getNamelessWorkspaceIdentifier: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const getPairListener: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const getPairTarget: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const getPreviewPaths: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const getPreviewStateObservable: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const getPreviewValueWithFallback: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const getProjectGrants: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const getProviderTitle: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const getReleaseDocumentIdFromReleaseId: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver`. This export is `@internal` and can change or disappear in any release.
 */
export declare const getReleaseIdFromReleaseDocumentId: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const getReleaseTone: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const getSchemaTypeTitle: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const getSearchableTypes: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const getSelectedVariant: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const getTargetDocument: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const getTargetScopeId: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const getTargetSiblings: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const getTemplatePermissions: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const getValueAtPath: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const getValueError: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const getVariantPublishedSibling: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver`. This export is `@internal` and can change or disappear in any release.
 */
export declare const getVariantTitle: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const getVariantType: never
// Code deleted in #16794: Studio no longer uses it internally.
/**
 * @deprecated Removed in v7. Use `VersionInlineBadge` and `getReleaseTone` from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`, which work differently: render `<VersionInlineBadge $tone={getReleaseTone(release)}>` instead of calling a function that returns a component. Import them only from code that is loaded lazily.
 */
export declare const getVersionInlineBadge: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const getWorkspaceIdentifier: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const globalScope: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const grantsPermissionOn: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const hasCommentMessageValue: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const idMatchesPerspective: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const initialDocumentFieldActions: never
// Code deleted in #16794: Studio no longer uses it internally.
/**
 * @deprecated Removed in v7. Use `item.diff.action === 'added'` instead.
 */
export declare const isAddedItemDiff: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const isAgentBundleName: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const isArray: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const isAuthStore: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const isBuilder: never
// Code deleted in #16795: Studio no longer uses it internally.
/**
 * @deprecated Removed in v7. Use `isCardinalityOneRelease` from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver`, which works differently: it takes a `ReleaseDocument` instead of any value, so first check `_type === 'system.release'`, or use `isReleaseDocument` from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`, only from code that is loaded lazily.
 */
export declare const isCardinalityOnePerspective: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver`. This export is `@internal` and can change or disappear in any release.
 */
export declare const isCardinalityOneRelease: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const isClientRequestError: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const isCookielessCompatibleLoginMethod: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const isCreateDocumentVersionEvent: never
/**
 * @deprecated Moved to `@sanity/types`. Import `{isCreateIfNotExistsMutation}` from `@sanity/types` instead of `sanity`.
 */
export declare const isCreateIfNotExistsMutation: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const isCreateLiveDocumentEvent: never
/**
 * @deprecated Moved to `@sanity/types`. Import `{isCreateMutation}` from `@sanity/types` instead of `sanity`.
 */
export declare const isCreateMutation: never
/**
 * @deprecated Moved to `@sanity/types`. Import `{isCreateOrReplaceMutation}` from `@sanity/types` instead of `sanity`.
 */
export declare const isCreateOrReplaceMutation: never
/**
 * @deprecated Moved to `@sanity/types`. Import `{isCreateSquashedMutation}` from `@sanity/types` instead of `sanity`.
 */
export declare const isCreateSquashedMutation: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const isDefaultVariant: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const isDeleteDocumentGroupEvent: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const isDeleteDocumentVersionEvent: never
/**
 * @deprecated Moved to `@sanity/types`. Import `{isDeleteMutation}` from `@sanity/types` instead of `sanity`.
 */
export declare const isDeleteMutation: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const isDocumentInSelectedVariant: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const isDocumentLimitError: never
// Code deleted in #16795: Studio no longer uses it internally.
/**
 * @deprecated Removed in v7. Use `isDraftId` from `sanity` on the document's `_id` instead.
 */
export declare const isDraft: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const isDraftPerspective: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const isEditDocumentVersionEvent: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const isEmptyObject: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const isFieldChange: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const isGoingToUnpublish: never
// Code deleted in #16794: Studio no longer uses it internally.
/**
 * @deprecated Removed in v7. Use `change.type === 'group'` instead.
 */
export declare const isGroupChange: never
/**
 * @deprecated Moved to `@sanity/types`. Import `{isIndexSegment}` from `@sanity/types` instead of `sanity`.
 */
export declare const isIndexSegment: never
/**
 * @deprecated Moved to `@sanity/types`. Import `{isIndexTuple}` from `@sanity/types` instead of `sanity`.
 */
export declare const isIndexTuple: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const isInvalidSessionError: never
/**
 * @deprecated Moved to `@sanity/types`. Import `{isKeySegment}` from `@sanity/types` instead of `sanity`.
 */
export declare const isKeySegment: never
/**
 * @deprecated Moved to `@sanity/types`. Import `{isKeyedObject}` from `@sanity/types` instead of `sanity`.
 */
export declare const isKeyedObject: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const isNetworkError: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const isNewDocument: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const isNonNullable: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const isNonSelectableTerminalEvent: never
/**
 * @deprecated Moved to `@sanity/types`. Import `{isPatchMutation}` from `@sanity/types` instead of `sanity`.
 */
export declare const isPatchMutation: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const isPausedCardinalityOneRelease: never
// Code deleted in #16795: Studio no longer uses it internally.
/**
 * @deprecated Removed in v7. Use `perspective === 'raw'` instead, or `perspective.includes('raw')` for a list of perspectives.
 */
export declare const isPerspectiveRaw: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const isPerspectiveWriteable: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const isPublishDocumentVersionEvent: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const isPublishedPerspective: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver`. This export is `@internal` and can change or disappear in any release.
 */
export declare const isRecord: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const isReleaseDocument: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const isReleasePerspective: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const isReleaseScheduledOrScheduling: never
// Code deleted in #16794: Studio no longer uses it internally.
/**
 * @deprecated Removed in v7. Use `item.diff.action === 'removed'` instead.
 */
export declare const isRemovedItemDiff: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const isScheduleDocumentVersionEvent: never
/**
 * @deprecated Moved to `@sanity/types`. Import `{isSearchStrategy}` from `@sanity/types` instead of `sanity`.
 */
export declare const isSearchStrategy: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const isString: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const isSystemBundle: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const isSystemBundleName: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const isTextSelectionComment: never
/**
 * @deprecated Moved to `@sanity/client`. Import `{isTimeoutError}` from `@sanity/client` instead of `sanity`.
 */
export declare const isTimeoutError: never
/**
 * @deprecated Moved to `@sanity/types`. Import `{isTitledListValue}` from `@sanity/types` instead of `sanity`.
 */
export declare const isTitledListValue: never
// Code deleted in #16795: Studio no longer uses it internally.
/**
 * @deprecated Removed in v7. Use `Boolean` instead, as in `.filter(Boolean)`, or write the one-line type guard yourself where you need the narrowing.
 */
export declare const isTruthy: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const isUnauthorizedError: never
// Code deleted in #16794: Studio no longer uses it internally.
/**
 * @deprecated Removed in v7. Use `diff.action === 'unchanged'` instead.
 */
export declare const isUnchangedDiff: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const isUnpublishDocumentEvent: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const isUnscheduleDocumentVersionEvent: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const isUpdateLiveDocumentEvent: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const isValidAnnouncementAudience: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const isValidAnnouncementRole: never
/**
 * @deprecated Moved to `@sanity/types`. Import `{isValidationError}` from `@sanity/types` instead of `sanity`.
 */
export declare const isValidationError: never
/**
 * @deprecated Moved to `@sanity/types`. Import `{isValidationErrorMarker}` from `@sanity/types` instead of `sanity`.
 */
export declare const isValidationErrorMarker: never
/**
 * @deprecated Moved to `@sanity/types`. Import `{isValidationInfo}` from `@sanity/types` instead of `sanity`.
 */
export declare const isValidationInfo: never
/**
 * @deprecated Moved to `@sanity/types`. Import `{isValidationInfoMarker}` from `@sanity/types` instead of `sanity`.
 */
export declare const isValidationInfoMarker: never
/**
 * @deprecated Moved to `@sanity/types`. Import `{isValidationWarning}` from `@sanity/types` instead of `sanity`.
 */
export declare const isValidationWarning: never
/**
 * @deprecated Moved to `@sanity/types`. Import `{isValidationWarningMarker}` from `@sanity/types` instead of `sanity`.
 */
export declare const isValidationWarningMarker: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const isVariantId: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const joinPath: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const listenQuery: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const listenerGate: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const matchWorkspace: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const measureFirstEmission: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const measureFirstMatch: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const mergeParseErrors: never
// Code deleted in #16795: Studio no longer uses it internally.
/**
 * @deprecated Removed in v7. Use `{...document, _id: 'drafts.'}` instead.
 */
export declare const newDraftFrom: never
// Code deleted in #16794: Studio no longer uses it internally.
/**
 * @deprecated Removed in v7. Use an empty function, `() => {}`, instead.
 */
export declare const noop: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const normalizeIndexSegment: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const normalizeIndexTupleSegment: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const normalizeKeySegment: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const normalizePathSegment: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const onRetry: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver`. This export is `@internal` and can change or disappear in any release.
 */
export declare const operationEvents: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const operatorDefinitions: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const parseRetryAfter: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const parseStudioDiagnostics: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const passthroughErrorHandler: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const pathsAreEqual: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const pauseWhileDocumentHidden: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const prefixPath: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const prepareConfig: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const prepareForPreview: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const prepareTemplates: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const reconnectListener: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const remoteSnapshots: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const removeDupes: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const removeMissingReferences: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const resolveConditionalProperty: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/cli`. Import `{resolveConfig}` from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/cli` instead of `sanity`. This export is `@internal` and can change or disappear in any release.
 */
export declare const resolveConfig: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const resolveDiffComponent: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const resolveInitialObjectValue: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver`. This export is `@internal` and can change or disappear in any release.
 */
export declare const resolveInitialValue: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver`. This export is `@internal` and can change or disappear in any release.
 */
export declare const resolveInitialValueForType: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const resolveSchemaTypes: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const retryTransientFetch: never
/**
 * @deprecated Moved to `@sanity/types`. Import `{searchStrategies}` from `@sanity/types` instead of `sanity`.
 */
export declare const searchStrategies: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const selectUpstreamVersion: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const serializeError: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const setAtPath: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const sliceString: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const snapshotPair: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver`. This export is `@internal` and can change or disappear in any release.
 */
export declare const sortReleases: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const supportsTouch: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const toMutationPatches: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver`. This export is `@internal` and can change or disappear in any release.
 */
export declare const truncateString: never
// Code deleted in #16795: Studio no longer uses it internally.
/**
 * @deprecated Removed in v7. Delete the usage: it returned the inline error script of Studio's own HTML page, which Studio no longer uses.
 */
export declare const uncaughtErrorHandler: never
// Code deleted in #16795: Studio no longer uses it internally.
/**
 * @deprecated Removed in v7. Use `useUnstableObserveDocument` from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`, which works differently: it takes the document ID as its only argument, not a `[documentId, apiConfig]` tuple. Import it only from code that is loaded lazily. See "Rewrite code that uses removed exports" at https://www.sanity.io/docs/help/v6-to-v7.
 */
export declare const unstable_useObserveDocument: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const unstable_useValuePreview: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const uploadSchema: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const usEnglishLocale: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver`. This export is `@internal` and can change or disappear in any release.
 */
export declare const useActiveReleases: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver`. This export is `@internal` and can change or disappear in any release.
 */
export declare const useActiveWorkspace: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const useAgentVersionDisplay: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const useAllReleases: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const useAllVariants: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const useAnnotationColor: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const useArchivedReleases: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const useCanvasNavigate: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const useChangeIndicatorsReportedValues: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const useChangeIndicatorsReporter: never
// Code deleted in #16795: Studio no longer uses it internally.
/**
 * @deprecated Removed in v7. Use `useColorSchemeValue` from `sanity`, which works differently: it returns the scheme itself, not `{scheme, setScheme}`. To change the scheme, use `useColorSchemeSetValue` from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`, only from code that is loaded lazily, which returns `false` when the scheme is set from outside the Studio. See "Rewrite code that uses removed exports" at https://www.sanity.io/docs/help/v6-to-v7.
 */
export declare const useColorScheme: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const useColorSchemeInternalValue: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const useColorSchemeOptions: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const useColorSchemeSetValue: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const useComlinkStore: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const useComments: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const useCommentsEnabled: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const useCommentsEnabledV2: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const useCommentsMode: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const useCommentsModeV2: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const useCommentsSelectedPath: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const useCommentsTelemetry: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const useConditionalToast: never
/**
 * @deprecated Removed in v7. Use `useConfigContextFromWorkspace` from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy` instead, only from code that is loaded lazily: pass it the workspace in place of the source, and it returns the same `ConfigContext`.
 */
export declare const useConfigContextFromSource: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const useConnectionState: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const useConnectionStatusStore: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const useCopyErrorDetails: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const useCreatableVariantInitialValue: never
/**
 * @deprecated Moved to `sanity/i18n`. Import `{useCurrentLocale}` from `sanity/i18n` instead of `sanity`.
 */
export declare const useCurrentLocale: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const useDidUpdate: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const useDiffAnnotationColor: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const useDivergenceNavigator: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const useDocumentChange: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const useDocumentDivergences: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const useDocumentForm: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const useDocumentIdStack: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const useDocumentLimitsUpsellContext: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const useDocumentOperation: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const useDocumentOperationEvent: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const useDocumentPairPermissions: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const useDocumentPairPermissionsFromHookFactory: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const useDocumentPresence: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const useDocumentPreviewValues: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const useDocumentSyncState: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const useDocumentType: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const useDocumentValuePermissions: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const useDocumentValues: never
// Code deleted in #16916: remove DocumentStatus, DocumentStatusIndicator and useDocumentVersionInfo from the sanity exports.
/**
 * @deprecated Removed in v7. Use `useDocumentVersions` from `sanity`, which works differently: it takes `{documentId}` and returns every version, release versions included, in one `versions` array, with `loading` in place of `isLoading`, so pick the draft and published versions out of it yourself. See "Rewrite code that uses removed exports" at https://www.sanity.io/docs/help/v6-to-v7.
 */
export declare const useDocumentVersionInfo: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const useDocumentVersionTitle: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const useEditState: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const useEnhancedObjectDialog: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const useEvents: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const useEventsStore: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const useExcludedPerspective: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const useFeatureEnabled: never
// Code deleted in #16795: Studio no longer uses it internally.
/**
 * @deprecated Removed in v7. Delete the usage: it sent Studio's own in-product feedback, and Studio no longer uses it.
 */
export declare const useFeedback: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const useFieldActions: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const useFilteredReleases: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const useFormCallbacks: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const useFormState: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const useFormatRelativeLocalePublishDate: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const useGetI18nText: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const useGlobalCopyPasteElementHandler: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const useGlobalPresence: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const useHistoryStore: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const useHoveredField: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const useI18nText: never
// Code deleted in #16795: Studio no longer uses it internally.
/**
 * @deprecated Removed in v7. Delete the usage: it sent Studio's own in-product feedback, and Studio no longer uses it.
 */
export declare const useInStudioFeedback: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const useInitialValue: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver`. This export is `@internal` and can change or disappear in any release.
 */
export declare const useInitialValueResolverContext: never
// Code deleted in #16795: Studio no longer uses it internally.
/**
 * @deprecated Removed in v7. Use `usePerspective` from `sanity`, which works differently: it returns the perspective context, not a boolean, and the release is active when `selectedPerspective` is `'drafts'` or a release whose `state` is `'active'`.
 */
export declare const useIsReleaseActive: never
// Code deleted in #16109: remove the deprecated legacy key-value store.
/**
 * @deprecated Removed in v7. There is no replacement: the legacy key-value store is gone, so store the values yourself. See "Rewrite code that uses removed exports" at https://www.sanity.io/docs/help/v6-to-v7.
 */
export declare const useKeyValueStore: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const useLoadable: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const useLocale: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const useManageFavorite: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const useMiddlewareComponents: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const useNavigateToCanvasDoc: never
// Code deleted in #16795: Studio no longer uses it internally.
/**
 * @deprecated Removed in v7. Use `ScrollContext` from `sanity/_singletons`, which works differently: read it with `useContext(ScrollContext)` and return `context?.subscribe(callback)` from a `useEffect`.
 */
export declare const useOnScroll: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const useParseErrorForPath: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const useParseErrors: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const usePauseToEditScheduledDraft: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const usePausedScheduledDraft: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const usePortalBoundary: never
// Code deleted in #16795: Studio no longer uses it internally.
/**
 * @deprecated Removed in v7. Use `PreviewCardContext` from `sanity/_singletons` instead: read it with `useContext(PreviewCardContext)`, which returns the same `{selected}` value.
 */
export declare const usePreviewCard: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const useProject: never
// Code deleted in #16795: Studio no longer uses it internally.
/**
 * @deprecated Removed in v7. Use `useProjectStore` from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`, which works differently: its `getDatasets()` returns an observable of the datasets instead of `{value}`, so subscribe to it, for example with `useObservable` from `react-rx`. Import it only from code that is loaded lazily.
 */
export declare const useProjectDatasets: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const useProjectStore: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const useReconnectingToast: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const useReferenceInputOptions: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver`. This export is `@internal` and can change or disappear in any release.
 */
export declare const useRelativeTime: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const useReleasesIds: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const useReleasesToolAvailable: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const useRenderingContextStore: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const useReportParseError: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const useResolveInitialValueForType: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const useResourceCache: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const useRetryCountdown: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const useReviewChanges: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const useRovingFocus: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const useScheduledDraftDocument: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver`. This export is `@internal` and can change or disappear in any release.
 */
export declare const useScheduledDraftsEnabled: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const useSearchMachine: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const useSearchMaxFieldDepth: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const useSearchState: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver`. This export is `@internal` and can change or disappear in any release.
 */
export declare const useSetPerspective: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const useSetVariant: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const useShallowUnique: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const useSingleDocRelease: never
// Code deleted in #17028: remove workspace sources.
/**
 * @deprecated Removed in v7. Use `useWorkspace` from `sanity` instead: each workspace is a single source now, with the same properties.
 */
export declare const useSource: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const useStudioFeedbackTags: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const useStudioUrl: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const useSyncState: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const useTargetDocumentState: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const useTargetScopeId: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const useTelemetryConsent: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver`. This export is `@internal` and can change or disappear in any release.
 */
export declare const useTemplatePermissions: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const useTemplatePermissionsFromHookFactory: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const useThrottledCallback: never
// Code deleted in #16795: Studio no longer uses it internally.
/**
 * @deprecated Removed in v7. Use `useRelativeTime` from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver`, which works differently: its `agoSuffix` option is called `useTemporalPhrase`.
 */
export declare const useTimeAgo: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver`. This export is `@internal` and can change or disappear in any release.
 */
export declare const useTimeZone: never
// Code deleted in #13545: remove legacy timeline path and beta.eventsAPI.documents option.
/**
 * @deprecated Removed in v7. Use `useEventsStore` from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`, which works differently: it returns the document history as `events`, with `loading` and `loadMoreEvents`, so read those instead of selecting from a timeline store. Import it only from code that is loaded lazily, and type it with `EventsStore` from `sanity`. See "Rewrite code that uses removed exports" at https://www.sanity.io/docs/help/v6-to-v7.
 */
export declare const useTimelineSelector: never
// Code deleted in #13545: remove legacy timeline path and beta.eventsAPI.documents option.
/**
 * @deprecated Removed in v7. Use `useEventsStore` from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`, which works differently: it takes the same `documentId`, `documentType`, `rev` and `since`, and returns the document history as `events`, with `loading` and `loadMoreEvents`, instead of a timeline store. Import it only from code that is loaded lazily, and type it with `EventsStore` from `sanity`. See "Rewrite code that uses removed exports" at https://www.sanity.io/docs/help/v6-to-v7.
 */
export declare const useTimelineStore: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const useTrackerStore: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const useTrackerStoreReporter: never
/**
 * @deprecated Moved to `sanity/i18n`. Import `{useTranslation}` from `sanity/i18n` instead of `sanity`.
 */
export declare const useTranslation: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const useUnique: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const useUnstableObserveDocument: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const useUser: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const useUserColor: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver`. This export is `@internal` and can change or disappear in any release.
 */
export declare const useUserColorManager: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const useUserStore: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const useValidationStatus: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const useValuePreview: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const useVariantDocumentOperations: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const useVersionOperations: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const useVersionRelease: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const useVirtualizerScrollInstance: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const useVisibleWorkspaces: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const useWorkspaceLoader: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver`. This export is `@internal` and can change or disappear in any release.
 */
export declare const useWorkspaces: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const useZIndex: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const validateBasePaths: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const validateNames: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const validateStructureNodeId: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const validateWorkspaces: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver`. This export is `@internal` and can change or disappear in any release.
 */
export declare const validation: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const visitDiff: never
// </tombstones>
