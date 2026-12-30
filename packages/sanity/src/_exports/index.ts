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
export {defineCapability} from '../core/webmcp/defineCapability'
export {CapabilityError, type CapabilityErrorOptions} from '../core/webmcp/errors'
export {requiredField} from '../core/webmcp/input/requiredField'
export {useAgentTool} from '../core/webmcp/surfaces/useAgentTool'
export {useCapability} from '../core/webmcp/surfaces/useCapability'
export {
  type AgentTool,
  type AgentToolInputSchema,
  type Capability,
  type CapabilityAvailability,
  type CapabilityCheckContext,
  type CapabilityDefinition,
  type CapabilityDocument,
  type CapabilityDocumentSnapshot,
  type CapabilityDocumentTarget,
  type CapabilityEditOptions,
  type CapabilityEffect,
  type CapabilityInputField,
  type CapabilityInputValues,
  type CapabilityOutcome,
  type CapabilityPatch,
  type CapabilityRunContext,
  type CapabilityServices,
  type CapabilitySurfaces,
  type CapabilityTarget,
  type CapabilityTargetDocument,
  type InferCapabilityInput,
  type RequiredInputField,
  type UseCapabilityResult,
} from '../core/webmcp/types'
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
// Type-only: values are `export declare const X: Tombstone<…>` (`never` for the few generate.mjs
// names) and types are `export type X = Tombstone<…> & {}`, so a use fails type checking with the
// message. Nothing here may emit runtime JavaScript. See AGENTS.md ("Export tombstones (v7)").
declare const TOMBSTONE: unique symbol
type Tombstone<Message extends string> = {readonly [TOMBSTONE]: Message}
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, render the beta `Studio` or `StudioProvider` from `sanity`, which matches the workspace from the URL itself, but you cannot pass custom not-found or loading components. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const ActiveWorkspaceMatcher: Tombstone<'`ActiveWorkspaceMatcher` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, call the beta `useAddonDataset` from `sanity` inside a Studio with comments or tasks enabled. Outside auto-updating Studios, the beta `useComments` from `@sanity/sdk-react/collaboration` also works. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const AddonDatasetProvider: Tombstone<'`AddonDatasetProvider` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
// Code deleted in #16795: Studio no longer uses it internally.
/**
 * @deprecated Removed in v7. Delete the usage, or declare the type yourself: Studio no longer uses it, so its code was deleted.
 */
export type ArrayItemMetadata =
  Tombstone<'`ArrayItemMetadata` was removed from `sanity` in v7. Delete the usage, or declare the type yourself.'> & {}
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, call `props.renderDefault(props)` in a custom array input with `options.list` set on the array type. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const ArrayOfObjectOptionsInput: Tombstone<'`ArrayOfObjectOptionsInput` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
// Code deleted in #16794: Studio no longer uses it internally.
/**
 * @deprecated Removed in v7. Use `ArrayOfObjectsItem` from `sanity`, which works differently: it renders only item members (`member.kind === 'item'`), so render error members with `MemberItemError` from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`, only from code that is loaded lazily, or with your own UI.
 */
export declare const ArrayOfObjectsInputMember: Tombstone<'`ArrayOfObjectsInputMember` was removed from `sanity` in v7. Use `ArrayOfObjectsItem` from `sanity`, which works differently.'>
// Code deleted in #16794: Studio no longer uses it internally.
/**
 * @deprecated Removed in v7. Use `ArrayOfObjectsItem` from `sanity`, which works differently: it renders one item member (`member.kind === 'item'`), so map over `members` yourself and render error members with `MemberItemError` from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`, only from code that is loaded lazily, or with your own UI.
 */
export declare const ArrayOfObjectsInputMembers: Tombstone<'`ArrayOfObjectsInputMembers` was removed from `sanity` in v7. Use `ArrayOfObjectsItem` from `sanity`, which works differently.'>
// Code deleted in #16794: Studio no longer uses it internally.
/**
 * @deprecated Removed in v7. Use `MemberItemProps` from `sanity`, which works differently: it types the props of `ArrayOfObjectsItem`, which takes one item `member` instead of a list of `members`.
 */
export type ArrayOfObjectsInputMembersProps =
  Tombstone<'`ArrayOfObjectsInputMembersProps` was removed from `sanity` in v7. Use `MemberItemProps` from `sanity`, which works differently.'> & {}
// Code deleted in #16794: Studio no longer uses it internally.
/**
 * @deprecated Removed in v7. Use `MemberItemProps` from `sanity`, which works differently: it types the props of `ArrayOfObjectsItem`, whose `member` is an item member only (`member.kind === 'item'`).
 */
export type ArrayOfObjectsMemberProps =
  Tombstone<'`ArrayOfObjectsMemberProps` was removed from `sanity` in v7. Use `MemberItemProps` from `sanity`, which works differently.'> & {}
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, call `props.renderDefault(props)` in a custom array input with `options.list` set. A string array with `layout: 'tags'` gets the tags input. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const ArrayOfOptionsInput: Tombstone<'`ArrayOfOptionsInput` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, call `props.renderDefault(props)` in a custom input with `options.list` set. A string array with `layout: 'tags'` gets the tags input. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const ArrayOfPrimitiveOptionsInput: Tombstone<'`ArrayOfPrimitiveOptionsInput` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Removed in v7. Use `AuthConfig` from `sanity` instead: it types the workspace `auth` config key, which takes these options directly in place of `createAuthStore()`.
 */
export type AuthStoreOptions =
  Tombstone<'`AuthStoreOptions` was removed from `sanity` in v7. Use `AuthConfig` from `sanity` instead.'> & {}
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const AutoCollapseMenu: Tombstone<'`AutoCollapseMenu` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
// Code deleted in #16795: Studio no longer uses it internally.
/**
 * @deprecated Removed in v7. Use `DocumentAvailability` from `sanity` instead, as `DocumentAvailability['reason']`, which has the same values plus `'VERSION_DELETED'`.
 */
export type AvailabilityReason =
  Tombstone<"`AvailabilityReason` was removed from `sanity` in v7. Use `DocumentAvailability` from `sanity` instead, as `DocumentAvailability['reason']`, which has the same values plus `'VERSION_DELETED'`."> & {}
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, render `Badge` from `@sanity/ui` with `tone="primary"`, `radius={2}`, and `fontSize={1}`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const BetaBadge: Tombstone<'`BetaBadge` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, call `props.renderPreview` with `layout: 'blockImage'` in a custom block or object input. Outside auto-updating Studios, `useDocumentPreview` from `@sanity/sdk-react` also works. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const BlockImagePreview: Tombstone<'`BlockImagePreview` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, call `props.renderPreview` with `layout: 'block'` in a custom block or object input. Outside auto-updating Studios, `useDocumentPreview` from `@sanity/sdk-react` also works. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const BlockPreview: Tombstone<'`BlockPreview` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, call `props.renderDefault(props)` in a custom boolean input. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const BooleanInput: Tombstone<'`BooleanInput` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, set `document.comments.enabled` in the workspace config, or filter `document.inspectors` by the inspector name `'sanity/comments'`, which is not a stable contract. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const COMMENTS_INSPECTOR_NAME: Tombstone<'`COMMENTS_INSPECTOR_NAME` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, call `useClient` from `sanity` and treat the time before a `welcome` event from `client.listen` as connecting. This tracks only your own listener. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const CONNECTING: Tombstone<'`CONNECTING` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const CONTENT_RELEASES_TIME_ZONE_SCOPE: Tombstone<'`CONTENT_RELEASES_TIME_ZONE_SCOPE` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate outside auto-updating Studios, use the beta `useCapabilities` from `@sanity/sdk-react/dashboard`, which covers only Dashboard host capabilities. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const CapabilityGate: Tombstone<'`CapabilityGate` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const ChangeBreadcrumb: Tombstone<'`ChangeBreadcrumb` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const ChangeConnectorRoot: Tombstone<'`ChangeConnectorRoot` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const ChangeFieldWrapper: Tombstone<'`ChangeFieldWrapper` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, keep the default field or call `props.renderDefault(props)` in a custom field, and Studio draws the indicator on the whole field. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const ChangeIndicator: Tombstone<'`ChangeIndicator` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const ChangeIndicatorsTracker: Tombstone<'`ChangeIndicatorsTracker` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const ChangeList: Tombstone<'`ChangeList` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const ChangeResolver: Tombstone<'`ChangeResolver` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const ChangeTitleSegment: Tombstone<'`ChangeTitleSegment` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, render `Card`, `Stack`, and `Text` from `@sanity/ui` with `tone="caution"` and your own error copy. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const ChangesError: Tombstone<'`ChangesError` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, render `Button` from `@sanity/ui` with `radius="full"` and your own padding. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const Chip: Tombstone<'`Chip` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, render `Spinner` from `@sanity/ui`, which shows no percentage. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const CircularProgress: Tombstone<'`CircularProgress` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const CollapseMenu: Tombstone<'`CollapseMenu` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const CollapseMenuButton: Tombstone<'`CollapseMenuButton` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
// Code deleted in #16795: Studio no longer uses it internally.
/**
 * @deprecated Removed in v7. Use `ColorSchemeProvider` from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver` instead, which works on v6 and v7: it takes the same props, but keep passing `scheme`, or it manages the scheme itself.
 */
export declare const ColorSchemeCustomProvider: Tombstone<'`ColorSchemeCustomProvider` was removed from `sanity` in v7. Use `ColorSchemeProvider` from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver` instead, which works on v6 and v7.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, pass `onSchemeChange` to the beta `Studio` or `StudioProvider` from `sanity`, which saves the chosen scheme itself. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const ColorSchemeLocalStorageProvider: Tombstone<'`ColorSchemeLocalStorageProvider` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver`. To migrate, pass `scheme` and `onSchemeChange` to the beta `Studio` or `StudioProvider` from `sanity`. Passing `scheme` without `onSchemeChange` hides the Appearance menu. This export is `@internal` and can change or disappear in any release.
 */
export declare const ColorSchemeProvider: Tombstone<'`ColorSchemeProvider` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver`.'>
// Code deleted in #13545: remove legacy timeline path and beta.eventsAPI.documents option.
/**
 * @deprecated Removed in v7. Use `EventsStore` from `sanity`, which works differently: it holds the document history as events, and `useEventsStore` from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy` returns it, only from code that is loaded lazily. See "Rewrite code that uses removed exports" at https://www.sanity.io/docs/help/v6-to-v7.
 */
export type CombinedDocument =
  Tombstone<'`CombinedDocument` was removed from `sanity` in v7. Use `EventsStore` from `sanity`, which works differently.'> & {}
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const CommandList: Tombstone<'`CommandList` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate outside auto-updating Studios, use the beta `useCommentActions` from `@sanity/sdk-react/collaboration` and call `removeComment` from your own `Dialog` from `@sanity/ui`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const CommentDeleteDialog: Tombstone<'`CommentDeleteDialog` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, use `CommentIcon` from `@sanity/icons/Comment`, which has no strike-through. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const CommentDisabledIcon: Tombstone<'`CommentDisabledIcon` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const CommentInlineHighlightSpan: Tombstone<'`CommentInlineHighlightSpan` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate outside auto-updating Studios, use the beta `useCommentActions` from `@sanity/sdk-react/collaboration` and call `createComment` from your own input, without the mentions editor. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const CommentInput: Tombstone<'`CommentInput` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const CommentsAuthoringPathProvider: Tombstone<'`CommentsAuthoringPathProvider` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, set `document.comments.enabled` in the workspace config. You cannot read the resolved value in a component. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const CommentsEnabledProvider: Tombstone<'`CommentsEnabledProvider` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, set `document.comments.enabled` in the workspace config. You cannot read the resolved value in a component. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const CommentsEnabledProviderV2: Tombstone<'`CommentsEnabledProviderV2` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
// Code deleted in #16890: Studio no longer uses it internally.
/**
 * @deprecated Removed in v7. Use `CommentsIntentContext` from `sanity/_singletons` instead: render `<CommentsIntentContext.Provider value={getIntent}>` in place of `<CommentsIntentProvider getIntent={getIntent}>`.
 */
export declare const CommentsIntentProvider: Tombstone<'`CommentsIntentProvider` was removed from `sanity` in v7. Use `CommentsIntentContext` from `sanity/_singletons` instead.'>
// Code deleted in #16890: Studio no longer uses it internally.
/**
 * @deprecated Removed in v7. Use `CommentIntentGetter` from `sanity` instead to type the getter, which you pass as the `value` of `CommentsIntentContext` from `sanity/_singletons`.
 */
export type CommentsIntentProviderProps =
  Tombstone<'`CommentsIntentProviderProps` was removed from `sanity` in v7. Use `CommentIntentGetter` from `sanity` instead to type the getter, which you pass as the `value` of `CommentsIntentContext` from `sanity/_singletons`.'> & {}
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate outside auto-updating Studios, use the beta `useCommentThreads` from `@sanity/sdk-react/collaboration` and render your own list. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const CommentsList: Tombstone<'`CommentsList` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate outside auto-updating Studios, use the beta `useComments`, `useCommentThreads`, or `useCommentActions` from `@sanity/sdk-react/collaboration`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const CommentsProvider: Tombstone<'`CommentsProvider` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate outside auto-updating Studios, use the beta `useComments`, `useCommentThreads`, or `useCommentActions` from `@sanity/sdk-react/collaboration`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const CommentsProviderV2: Tombstone<'`CommentsProviderV2` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const CommentsSelectedPathProvider: Tombstone<'`CommentsSelectedPathProvider` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
// Code deleted in #16795: Studio no longer uses it internally.
/**
 * @deprecated Removed in v7. Delete the usage, or declare the type yourself: Studio no longer uses it, so its code was deleted.
 */
export type CommitFunction =
  Tombstone<'`CommitFunction` was removed from `sanity` in v7. Delete the usage, or declare the type yourself.'> & {}
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, call `props.renderPreview` with `layout: 'compact'` in a custom input, or render the beta `DefaultPreview` from `sanity` as a taller two-line row. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const CompactPreview: Tombstone<'`CompactPreview` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, build rules on the argument of a schema `validation` callback, typed with `Rule` from `sanity`, or validate a whole document with the beta `validateDocument` from `sanity`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const ConcreteRuleClass: Tombstone<'`ConcreteRuleClass` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, render the beta `Studio` from `sanity`, which shows the config error screen itself. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const ConfigErrorGate: Tombstone<'`ConfigErrorGate` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const ConfigPropertyError: Tombstone<'`ConfigPropertyError` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const ConfigResolutionError: Tombstone<'`ConfigResolutionError` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver`. To migrate, use `Button` from `@sanity/ui` with `EllipsisHorizontalIcon` from `@sanity/icons` as the `MenuButton` button, and add your own tooltip and `aria-label`. This export is `@internal` and can change or disappear in any release.
 */
export declare const ContextMenuButton: Tombstone<'`ContextMenuButton` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver`.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver`. To migrate, render the beta `Studio` from `sanity`, which shows the CORS error screen itself. This export is `@internal` and can change or disappear in any release.
 */
export declare const CorsOriginErrorScreen: Tombstone<'`CorsOriginErrorScreen` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver`.'>
/**
 * @deprecated Removed in v7. Use `AuthConfig` from `sanity` instead: it types the workspace `auth` config key, which takes these options directly in place of `createAuthStore()`.
 */
export type CreateAuthStoreOptions =
  Tombstone<'`CreateAuthStoreOptions` was removed from `sanity` in v7. Use `AuthConfig` from `sanity` instead.'> & {}
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, render the beta `ReferenceInput` from `sanity` or call `props.renderDefault(props)` in a custom reference input, which includes the create button. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const CreateReferenceButton: Tombstone<'`CreateReferenceButton` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
// Code deleted in #16297: Studio never read it.
/**
 * @deprecated Removed in v7. Use `ReferenceFilterResolver` from `sanity` instead: Studio never read the cross-dataset version.
 */
export type CrossDatasetReferenceFilterResolver =
  Tombstone<'`CrossDatasetReferenceFilterResolver` was removed from `sanity` in v7. Use `ReferenceFilterResolver` from `sanity` instead.'> & {}
// Code deleted in #16297: Studio never read it.
/**
 * @deprecated Removed in v7. Use `ReferenceFilterSearchOptions` from `sanity` instead: Studio never read the cross-dataset version.
 */
export type CrossDatasetReferenceFilterSearchOptions =
  Tombstone<'`CrossDatasetReferenceFilterSearchOptions` was removed from `sanity` in v7. Use `ReferenceFilterSearchOptions` from `sanity` instead.'> & {}
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, call `props.renderDefault(props)` in a custom input on a `crossDatasetReference` field. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const CrossDatasetReferenceInput: Tombstone<'`CrossDatasetReferenceInput` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, fetch the referenced document with `useClient` from `sanity` configured for its project and dataset, and pass its values to the beta `DefaultPreview` from `sanity`, without live updates. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const CrossDatasetReferencePreview: Tombstone<'`CrossDatasetReferencePreview` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, declare your own annotations list typed with `BlockAnnotationDefinition` from `sanity`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const DEFAULT_ANNOTATIONS: Tombstone<'`DEFAULT_ANNOTATIONS` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, declare your own styles list typed with `BlockStyleDefinition` from `sanity`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const DEFAULT_BLOCK_STYLES: Tombstone<'`DEFAULT_BLOCK_STYLES` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, declare your own decorators list typed with `BlockDecoratorDefinition` from `sanity`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const DEFAULT_DECORATORS: Tombstone<'`DEFAULT_DECORATORS` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, declare your own list typed with `BlockListDefinition` from `sanity`, such as `bullet` and `number` entries, and add `i18nTitleKey` if you need translated titles. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const DEFAULT_LIST_TYPES: Tombstone<'`DEFAULT_LIST_TYPES` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const DEFAULT_MAX_RECURSION_DEPTH: Tombstone<'`DEFAULT_MAX_RECURSION_DEPTH` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver`. To migrate, pin your own `apiVersion` in `useClient` from `sanity`, or in `getClient` in config callbacks. Outside auto-updating Studios, `useClient` from `@sanity/sdk-react` also works. This export is `@internal` and can change or disappear in any release.
 */
export declare const DEFAULT_STUDIO_CLIENT_OPTIONS: Tombstone<'`DEFAULT_STUDIO_CLIENT_OPTIONS` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver`.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const DEFAULT_VARIANT_TYPE_KEY: Tombstone<'`DEFAULT_VARIANT_TYPE_KEY` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `@sanity/client/csm`. Import `{DRAFTS_FOLDER}` from `@sanity/client/csm` instead of `sanity`.
 */
export declare const DRAFTS_FOLDER: Tombstone<'`DRAFTS_FOLDER` moved from `sanity` to `@sanity/client/csm`.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const DashboardLink: Tombstone<'`DashboardLink` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, call `props.renderDefault(props)` in a custom input on a `date` field. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const DateInput: Tombstone<'`DateInput` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const Delay: Tombstone<'`Delay` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const DiagnosticsReport: Tombstone<'`DiagnosticsReport` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, set the beta `components.diff` option on the schema type and render a `Card` from `@sanity/ui` around `diff.toValue`, without Studio's author colors. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const DiffCard: Tombstone<'`DiffCard` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, remove the wrapper, because Studio already renders `components.diff` output inside an error boundary. For finer guarding, use `ErrorBoundary` from `@sanity/ui`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const DiffErrorBoundary: Tombstone<'`DiffErrorBoundary` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, render `diff.fromValue` and `diff.toValue` in your `components.diff`, for example with the beta `DefaultPreview` from `sanity` and `ArrowRightIcon` from `@sanity/icons`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const DiffFromTo: Tombstone<'`DiffFromTo` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const DiffInspectWrapper: Tombstone<'`DiffInspectWrapper` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, check `diff.type === 'string'` in your `components.diff` and render `diff.segments` as inserted, deleted, and plain spans, without author colors. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const DiffString: Tombstone<'`DiffString` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, render each entry of `diff.segments` in your `components.diff`, wrapping `added` text in `ins` and `removed` text in `del`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const DiffStringSegment: Tombstone<'`DiffStringSegment` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, wrap your diff in `Tooltip` from `@sanity/ui` with the beta `UserAvatar` from `sanity` and a date from `useDateTimeFormat` from `sanity`. Outside auto-updating Studios, `useUser` from `@sanity/sdk-react` also works. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const DiffTooltip: Tombstone<'`DiffTooltip` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const DivergencesProvider: Tombstone<'`DivergencesProvider` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, read versions with the beta `useDocumentVersions` from `sanity` and render your own list grouped by the beta `readVersionType` from `sanity`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const DocumentGroupInventory: Tombstone<'`DocumentGroupInventory` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const DocumentGroupInventoryFeedbackAction: Tombstone<'`DocumentGroupInventoryFeedbackAction` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate outside auto-updating Studios, use the beta `usePresenceForDocument` from `@sanity/sdk-react` and render the beta `UserAvatar` from `sanity` for each user. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const DocumentPreviewPresence: Tombstone<'`DocumentPreviewPresence` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
// Code deleted in #13545: remove legacy timeline path and beta.eventsAPI.documents option.
/**
 * @deprecated Removed in v7. Use `EventsStore` from `sanity`, which works differently: it holds the document history as events, and `useEventsStore` from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy` returns it, only from code that is loaded lazily. See "Rewrite code that uses removed exports" at https://www.sanity.io/docs/help/v6-to-v7.
 */
export type DocumentRemoteMutationVersionEvent =
  Tombstone<'`DocumentRemoteMutationVersionEvent` was removed from `sanity` in v7. Use `EventsStore` from `sanity`, which works differently.'> & {}
// Code deleted in #16916: remove DocumentStatus, DocumentStatusIndicator and useDocumentVersionInfo from the sanity exports.
/**
 * @deprecated Removed in v7. Use `DocumentVersionsStatus` from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`, which works differently: it takes the document's published ID as `documentGroupId` and loads the versions itself, instead of taking `draft`, `published` and `versions`. Import it only from code that is loaded lazily. See "Rewrite code that uses removed exports" at https://www.sanity.io/docs/help/v6-to-v7.
 */
export declare const DocumentStatus: Tombstone<'`DocumentStatus` was removed from `sanity` in v7. Use `DocumentVersionsStatus` from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`, which works differently. Import from that entry only in lazily loaded code.'>
// Code deleted in #16916: remove DocumentStatus, DocumentStatusIndicator and useDocumentVersionInfo from the sanity exports.
/**
 * @deprecated Removed in v7. Use `DocumentVersionsStatusIndicator` from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`, which works differently: it takes every version of the document in one `documentVersions` array, such as the `versions` of `useDocumentVersions` from `sanity`, instead of `draft`, `published` and `versions`. Import it only from code that is loaded lazily. See "Rewrite code that uses removed exports" at https://www.sanity.io/docs/help/v6-to-v7.
 */
export declare const DocumentStatusIndicator: Tombstone<'`DocumentStatusIndicator` was removed from `sanity` in v7. Use `DocumentVersionsStatusIndicator` from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`, which works differently. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, classify the version with the beta `readVersionType` from `sanity` and render your own icon from `@sanity/icons`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const DocumentVersionIcons: Tombstone<'`DocumentVersionIcons` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, list versions with the beta `useDocumentVersions` from `sanity` and render your own rows, formatting dates with `useDateTimeFormat` from `sanity`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const DocumentVersionsStatus: Tombstone<'`DocumentVersionsStatus` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, read versions from the beta `useDocumentVersions` from `sanity` and render one dot per version. Outside auto-updating Studios, `useDocumentPreview` from `@sanity/sdk-react` returns draft and published status only. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const DocumentVersionsStatusIndicator: Tombstone<'`DocumentVersionsStatusIndicator` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
// Code deleted in #16235: remove unstable_observePathsDocumentPair.
/**
 * @deprecated Removed in v7. Use `useDocumentPreviewStore` from `sanity`, which works differently: the store's `unstable_observePathsDocumentPair` that returned this type is gone, so combine its `observeDocumentPairAvailability` and `observePaths` to observe the draft and published values.
 */
export type DraftsModelDocument =
  Tombstone<'`DraftsModelDocument` was removed from `sanity` in v7. Use `useDocumentPreviewStore` from `sanity`, which works differently.'> & {}
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const EMPTY_ARRAY: Tombstone<'`EMPTY_ARRAY` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const EMPTY_OBJECT: Tombstone<'`EMPTY_OBJECT` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
// Code deleted in #16702: remove legacy scheduled publishing.
/**
 * @deprecated Removed in v7. There is no replacement: legacy scheduled publishing is the `@sanity/scheduled-publishing` plugin now, and the plugin does not export its form.
 */
export declare const EditScheduleForm: Tombstone<'`EditScheduleForm` was removed from `sanity` in v7. There is no replacement.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, call `props.renderDefault(props)` in a custom input on an `email` field, or render `TextInput` from `@sanity/ui` with `type="email"`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const EmailInput: Tombstone<'`EmailInput` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const ErrorActions: Tombstone<'`ErrorActions` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const ErrorMessage: Tombstone<'`ErrorMessage` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const Event: Tombstone<'`Event` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const EventsProvider: Tombstone<'`EventsProvider` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, remove your `components.diff` override so Studio uses the built-in diff for the type. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const FallbackDiff: Tombstone<'`FallbackDiff` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_singletons`. Import `{FeedbackContext}` from `sanity/_singletons` instead of `sanity`.
 */
export declare const FeedbackContext: Tombstone<'`FeedbackContext` moved from `sanity` to `sanity/_singletons`.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const FeedbackDialog: Tombstone<'`FeedbackDialog` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, register actions with the beta `defineDocumentFieldAction` from `sanity` under `document.unstable_fieldActions`, and Studio renders the menu in the field header. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const FieldActionMenu: Tombstone<'`FieldActionMenu` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, register actions with the beta `defineDocumentFieldAction` from `sanity` under `document.unstable_fieldActions`, and render fields through `props.renderDefault`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const FieldActionsProvider: Tombstone<'`FieldActionsProvider` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, return your actions from a resolver function in `document.unstable_fieldActions`, built with the beta `defineDocumentFieldAction` from `sanity`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const FieldActionsResolver: Tombstone<'`FieldActionsResolver` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const FieldChange: Tombstone<'`FieldChange` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, call `props.renderDefault(props)` in a custom field, or map `props.presence` to the beta `UserAvatar` from `sanity` inside an `AvatarStack` from `@sanity/ui`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const FieldPresence: Tombstone<'`FieldPresence` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, map `props.presence` to the beta `UserAvatar` from `sanity` inside an `AvatarStack` from `@sanity/ui`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const FieldPresenceInner: Tombstone<'`FieldPresenceInner` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, call `props.renderDefault(props)` in a custom field. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const FieldPresenceWithOverlay: Tombstone<'`FieldPresenceWithOverlay` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const Filters: Tombstone<'`Filters` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
// Code deleted in #16795: Studio no longer uses it internally.
/**
 * @deprecated Removed in v7. Delete the usage, or declare the type yourself: Studio no longer uses it, so its code was deleted.
 */
export type FormBuilderComponentResolverContext =
  Tombstone<'`FormBuilderComponentResolverContext` was removed from `sanity` in v7. Delete the usage, or declare the type yourself.'> & {}
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, call the callbacks on your input's props, such as `props.onChange` and `props.onPathFocus`. You cannot replace them for child inputs. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const FormCallbacksProvider: Tombstone<'`FormCallbacksProvider` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const FormCell: Tombstone<'`FormCell` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const FormContainer: Tombstone<'`FormContainer` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, put your UI in `components.input` and let Studio render the field, or call `props.renderDefault(props)` in a custom field. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const FormField: Tombstone<'`FormField` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, call `props.renderDefault(props)` in a custom field, or render `props.title` and `props.description` with `Text` from `@sanity/ui`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const FormFieldHeaderText: Tombstone<'`FormFieldHeaderText` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, call `props.renderDefault(props)` in a custom field on an object or array. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const FormFieldSet: Tombstone<'`FormFieldSet` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, keep the default field, or render the beta `UserAvatar` from `sanity` for each `props.presence` entry in a `Flex` from `@sanity/ui`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const FormFieldStatus: Tombstone<'`FormFieldStatus` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
// Code deleted in #16794: Studio no longer uses it internally.
/**
 * @deprecated Removed in v7. Delete the usage, or declare the type yourself: Studio no longer uses it, so its code was deleted.
 */
export type FormFieldValidation =
  Tombstone<'`FormFieldValidation` was removed from `sanity` in v7. Delete the usage, or declare the type yourself.'> & {}
// Code deleted in #16794: Studio no longer uses it internally.
/**
 * @deprecated Removed in v7. Delete the usage, or declare the type yourself: Studio no longer uses it, so its code was deleted.
 */
export type FormFieldValidationError =
  Tombstone<'`FormFieldValidationError` was removed from `sanity` in v7. Delete the usage, or declare the type yourself.'> & {}
// Code deleted in #16794: Studio no longer uses it internally.
/**
 * @deprecated Removed in v7. Delete the usage, or declare the type yourself: Studio no longer uses it, so its code was deleted.
 */
export type FormFieldValidationInfo =
  Tombstone<'`FormFieldValidationInfo` was removed from `sanity` in v7. Delete the usage, or declare the type yourself.'> & {}
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, call `props.renderDefault(props)` in a custom field, or show `props.validation` in a `Tooltip` from `@sanity/ui` with an icon from `@sanity/icons`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const FormFieldValidationStatus: Tombstone<'`FormFieldValidationStatus` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
// Code deleted in #16794: Studio no longer uses it internally.
/**
 * @deprecated Removed in v7. Delete the usage, or declare the type yourself: Studio no longer uses it, so its code was deleted.
 */
export type FormFieldValidationWarning =
  Tombstone<'`FormFieldValidationWarning` was removed from `sanity` in v7. Delete the usage, or declare the type yourself.'> & {}
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, filter `props.members` to the fields you want and pass them to `props.renderDefault` in a custom object input. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const FormInput: Tombstone<'`FormInput` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate outside auto-updating Studios, use `useDocument` and `useEditDocument` from `@sanity/sdk-react`, without form state or validation. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const FormProvider: Tombstone<'`FormProvider` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const FormRow: Tombstone<'`FormRow` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, call `useFormValue` from `sanity` inside a Studio form component. Outside auto-updating Studios, `useDocument` from `@sanity/sdk-react` returns stored values, not unsaved form state. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const FormValueProvider: Tombstone<'`FormValueProvider` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, lay out `diff.fromValue` and `diff.toValue` in a `Grid` from `@sanity/ui` with `ArrowRightIcon` from `@sanity/icons`, inside your `components.diff`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const FromTo: Tombstone<'`FromTo` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, render `ArrowRightIcon` or `ArrowDownIcon` from `@sanity/icons` inside muted `Text` from `@sanity/ui`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const FromToArrow: Tombstone<'`FromToArrow` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, call `useGetFormValue` from `sanity` inside a Studio form component. Outside a form, call `useClient` from `sanity` and read the stored document with `client.getDocument`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const GetFormValueProvider: Tombstone<'`GetFormValueProvider` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const GetHookCollectionState: Tombstone<'`GetHookCollectionState` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const GroupChange: Tombstone<'`GroupChange` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const HoveredFieldProvider: Tombstone<'`HoveredFieldProvider` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
// Code deleted in #16795: Studio no longer uses it internally.
/**
 * @deprecated Removed in v7. Use `useToast` from `@sanity/ui/toast`, which works differently: it is a hook, so call it in the component and use the `push` it returns instead of a ref.
 */
export declare const ImperativeToast: Tombstone<'`ImperativeToast` was removed from `sanity` in v7. Use `useToast` from `@sanity/ui/toast`, which works differently.'>
/**
 * @deprecated Moved to `sanity/i18n`. Import `{ImplicitLocaleResourceBundle}` from `sanity/i18n` instead of `sanity`.
 */
export type ImplicitLocaleResourceBundle =
  Tombstone<'`ImplicitLocaleResourceBundle` moved from `sanity` to `sanity/i18n`.'> & {}
/**
 * @deprecated Moved to `sanity/i18n`. Import `{InlineCode}` from `sanity/i18n` instead of `sanity`.
 */
export declare const InlineCode: Tombstone<'`InlineCode` moved from `sanity` to `sanity/i18n`.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, call `props.renderPreview` with `layout: 'inline'` in a custom object, array, or block component. Outside auto-updating Studios, `useDocumentPreview` from `@sanity/sdk-react` also works. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const InlinePreview: Tombstone<'`InlinePreview` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver`. To migrate, list the user's roles with `useCurrentUser` and `useListFormat` from `sanity` in your own message. Outside auto-updating Studios, `useDocumentPermissions` from `@sanity/sdk-react` also works. This export is `@internal` and can change or disappear in any release.
 */
export declare const InsufficientPermissionsMessage: Tombstone<'`InsufficientPermissionsMessage` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver`.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const IsLastPaneProvider: Tombstone<'`IsLastPaneProvider` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
// Code deleted in #16109: remove the deprecated legacy key-value store.
/**
 * @deprecated Removed in v7. There is no replacement: the legacy key-value store is gone, so store the values yourself. See "Rewrite code that uses removed exports" at https://www.sanity.io/docs/help/v6-to-v7.
 */
export type KeyValueStore =
  Tombstone<'`KeyValueStore` was removed from `sanity` in v7. There is no replacement.'> & {}
// Code deleted in #16109: remove the deprecated legacy key-value store.
/**
 * @deprecated Removed in v7. There is no replacement: the legacy key-value store is gone, so store the values yourself. See "Rewrite code that uses removed exports" at https://www.sanity.io/docs/help/v6-to-v7.
 */
export type KeyValueStoreValue =
  Tombstone<'`KeyValueStoreValue` was removed from `sanity` in v7. There is no replacement.'> & {}
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, use the literal `'drafts'`, or compare against the beta `useGetDefaultPerspective` from `sanity`, which returns `'published'` when drafts are disabled. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const LATEST: Tombstone<'`LATEST` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const LISTENER_PAUSE_GRACE_PERIOD: Tombstone<'`LISTENER_PAUSE_GRACE_PERIOD` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, use `LayerProvider` from `@sanity/ui` with a numeric `zOffset` you choose. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const LegacyLayerProvider: Tombstone<'`LegacyLayerProvider` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const LiveManifestRegisterProvider: Tombstone<'`LiveManifestRegisterProvider` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver`. To migrate, render `Spinner` from `@sanity/ui` in your own centered container with your own loading text. This export is `@internal` and can change or disappear in any release.
 */
export declare const LoadingBlock: Tombstone<'`LoadingBlock` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver`.'>
/**
 * @deprecated Moved to `sanity/i18n`. Import `{Locale}` from `sanity/i18n` instead of `sanity`.
 */
export type Locale = Tombstone<'`Locale` moved from `sanity` to `sanity/i18n`.'> & {}
/**
 * @deprecated Moved to `sanity/i18n`. Import `{LocaleConfigContext}` from `sanity/i18n` instead of `sanity`.
 */
export type LocaleConfigContext =
  Tombstone<'`LocaleConfigContext` moved from `sanity` to `sanity/i18n`.'> & {}
/**
 * @deprecated Moved to `sanity/i18n`. Import `{LocaleNestedResource}` from `sanity/i18n` instead of `sanity`.
 */
export type LocaleNestedResource =
  Tombstone<'`LocaleNestedResource` moved from `sanity` to `sanity/i18n`.'> & {}
/**
 * @deprecated Moved to `sanity/i18n`. Import `{LocalePluginOptions}` from `sanity/i18n` instead of `sanity`.
 */
export type LocalePluginOptions =
  Tombstone<'`LocalePluginOptions` moved from `sanity` to `sanity/i18n`.'> & {}
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, call `useTranslation` or `useCurrentLocale` from `sanity/i18n` inside Studio. Outside Studio, wrap components in the beta `StudioProvider` from `sanity`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const LocaleProvider: Tombstone<'`LocaleProvider` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, declare locales in `i18n.locales` with `defineLocale` and `defineLocaleResourceBundle` from `sanity/i18n`. You cannot pass your own i18next instance. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const LocaleProviderBase: Tombstone<'`LocaleProviderBase` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/i18n`. Import `{LocaleResourceBundle}` from `sanity/i18n` instead of `sanity`.
 */
export type LocaleResourceBundle =
  Tombstone<'`LocaleResourceBundle` moved from `sanity` to `sanity/i18n`.'> & {}
/**
 * @deprecated Moved to `sanity/i18n`. Import `{LocaleResourceKey}` from `sanity/i18n` instead of `sanity`.
 */
export type LocaleResourceKey =
  Tombstone<'`LocaleResourceKey` moved from `sanity` to `sanity/i18n`.'> & {}
/**
 * @deprecated Moved to `sanity/i18n`. Import `{LocaleResourceRecord}` from `sanity/i18n` instead of `sanity`.
 */
export type LocaleResourceRecord =
  Tombstone<'`LocaleResourceRecord` moved from `sanity` to `sanity/i18n`.'> & {}
/**
 * @deprecated Moved to `sanity/i18n`. Import `{LocaleSource}` from `sanity/i18n` instead of `sanity`.
 */
export type LocaleSource = Tombstone<'`LocaleSource` moved from `sanity` to `sanity/i18n`.'> & {}
/**
 * @deprecated Moved to `sanity/i18n`. Import `{LocaleWeekInfo}` from `sanity/i18n` instead of `sanity`.
 */
export type LocaleWeekInfo =
  Tombstone<'`LocaleWeekInfo` moved from `sanity` to `sanity/i18n`.'> & {}
/**
 * @deprecated Moved to `sanity/i18n`. Import `{LocalesBundlesOption}` from `sanity/i18n` instead of `sanity`.
 */
export type LocalesBundlesOption =
  Tombstone<'`LocalesBundlesOption` moved from `sanity` to `sanity/i18n`.'> & {}
/**
 * @deprecated Moved to `sanity/i18n`. Import `{LocalesOption}` from `sanity/i18n` instead of `sanity`.
 */
export type LocalesOption = Tombstone<'`LocalesOption` moved from `sanity` to `sanity/i18n`.'> & {}
// Code deleted in #16795: Studio no longer uses it internally.
/**
 * @deprecated Removed in v7. Delete the usage, or declare the type yourself: Studio no longer uses it, so its code was deleted.
 */
export type Location =
  Tombstone<'`Location` was removed from `sanity` in v7. Delete the usage, or declare the type yourself.'> & {}
/**
 * @deprecated Moved to `@sanity/types`. Import `{MEDIA_LIBRARY_ASSET_ASPECT_TYPE_NAME}` from `@sanity/types` instead of `sanity`.
 */
export declare const MEDIA_LIBRARY_ASSET_ASPECT_TYPE_NAME: Tombstone<'`MEDIA_LIBRARY_ASSET_ASPECT_TYPE_NAME` moved from `sanity` to `@sanity/types`.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, pass filtered `props.members` to `props.renderDefault` in a custom object input, or render the beta `ObjectInput` from `sanity` with the filtered members. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const MemberField: Tombstone<'`MemberField` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, keep error members in `props.members` and call `props.renderDefault(props)` in a custom object input. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const MemberFieldError: Tombstone<'`MemberFieldError` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, keep the `fieldSet` members in `props.members` and pass them to `props.renderDefault` in a custom object input. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const MemberFieldSet: Tombstone<'`MemberFieldSet` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, keep error members in the array and call `props.renderDefault(props)` in a custom array input, or render the beta `ArrayOfObjectsInput` from `sanity`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const MemberItemError: Tombstone<'`MemberItemError` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, build the row with `Flex`, `Box`, and `Text` from `@sanity/ui` and an icon from `@sanity/icons`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const MetaInfo: Tombstone<'`MetaInfo` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, render your own "No changes" copy with `Text` from `@sanity/ui`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const NoChanges: Tombstone<'`NoChanges` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, call `props.renderDefault(props)` in a custom input on a `number` field. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const NumberInput: Tombstone<'`NumberInput` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, filter `props.members` and pass them to `props.renderDefault`, or render the beta `ObjectInput` from `sanity` with the filtered members. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const ObjectInputMember: Tombstone<'`ObjectInputMember` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, filter `props.members` and pass them to `props.renderDefault`, or render the beta `ObjectInput` from `sanity` with the filtered members. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const ObjectInputMembers: Tombstone<'`ObjectInputMembers` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, filter `props.members` and pass them to `props.renderDefault`, or render the beta `ObjectInput` from `sanity` with the filtered members. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const ObjectMembers: Tombstone<'`ObjectMembers` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, use the literal `'published'`, which the `SystemBundle` type from `sanity` accepts. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const PUBLISHED: Tombstone<'`PUBLISHED` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const ParseErrorsProvider: Tombstone<'`ParseErrorsProvider` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
// Code deleted in #13545: remove legacy timeline path and beta.eventsAPI.documents option.
/**
 * @deprecated Removed in v7. Use `EventsStore` from `sanity`, which works differently: it holds the document history as events, and `useEventsStore` from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy` returns it, only from code that is loaded lazily. See "Rewrite code that uses removed exports" at https://www.sanity.io/docs/help/v6-to-v7.
 */
export type ParsedTimeRef =
  Tombstone<'`ParsedTimeRef` was removed from `sanity` in v7. Use `EventsStore` from `sanity`, which works differently.'> & {}
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver`. To migrate, read the current perspective with the beta `usePerspective` from `sanity`, or scope your own queries with `client.withConfig` through `useClient`. Outside auto-updating Studios, `useQuery` from `@sanity/sdk-react` also works. This export is `@internal` and can change or disappear in any release.
 */
export declare const PerspectiveProvider: Tombstone<'`PerspectiveProvider` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver`.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, return a dialog with `type: 'popover'` from a document action, or build one with `Popover` and `Card` from `@sanity/ui`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const PopoverDialog: Tombstone<'`PopoverDialog` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, use `PortalProvider` and `BoundaryElementProvider` from `@sanity/ui`. Studio popovers do not see your boundary. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const PortalBoundaryProvider: Tombstone<'`PortalBoundaryProvider` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
// Code deleted in #16795: Studio no longer uses it internally.
/**
 * @deprecated Removed in v7. Delete the usage, or declare the type yourself: Studio no longer uses it, so its code was deleted.
 */
export type Position =
  Tombstone<'`Position` was removed from `sanity` in v7. Delete the usage, or declare the type yourself.'> & {}
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, call `props.renderDefault`, which draws presence on default inputs, or wrap edit dialogs in the beta `EditPortal` from `sanity`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const PresenceOverlay: Tombstone<'`PresenceOverlay` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, read the beta `props.presence` on form inputs and fields, which is already scoped to the field path. Outside auto-updating Studios, the beta `usePresenceForDocument` from `@sanity/sdk-react` also works. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const PresenceScope: Tombstone<'`PresenceScope` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
// Code deleted in #16795: Studio no longer uses it internally.
/**
 * @deprecated Removed in v7. Delete the usage, or declare the type yourself: Studio no longer uses it, so its code was deleted.
 */
export type PresentUser =
  Tombstone<'`PresentUser` was removed from `sanity` in v7. Delete the usage, or declare the type yourself.'> & {}
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, call `props.renderPreview` in custom form components, or pair the beta `useDocumentPreviewStore` and `DefaultPreview` from `sanity`. Outside auto-updating Studios, `useDocumentPreview` from `@sanity/sdk-react` also works. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const Preview: Tombstone<'`Preview` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, use `Card` from `@sanity/ui` with `selected` or `pressed`. Previews inside it do not switch tone when selected. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const PreviewCard: Tombstone<'`PreviewCard` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, call `props.renderPreview` in custom form components, or pair the beta `useDocumentPreviewStore` and `DefaultPreview` from `sanity`. Outside auto-updating Studios, `useDocumentPreview` from `@sanity/sdk-react` also works. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const PreviewLoader: Tombstone<'`PreviewLoader` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, pass `intent="release"` and the release ID to `IntentLink` or `useIntentLink` from `sanity/router`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const RELEASES_INTENT: Tombstone<'`RELEASES_INTENT` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver`. To migrate, call `useClient` from `sanity` with `apiVersion: 'v2025-02-19'`. This export is `@internal` and can change or disappear in any release.
 */
export declare const RELEASES_STUDIO_CLIENT_OPTIONS: Tombstone<'`RELEASES_STUDIO_CLIENT_OPTIONS` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver`.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const RESOLVE_INITIAL_VALUE_TIMEOUT_MS: Tombstone<'`RESOLVE_INITIAL_VALUE_TIMEOUT_MS` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, render the beta `ReferenceInput` from `sanity`, or call `props.renderDefault` on a reference field. You cannot reuse the autocomplete on its own. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const ReferenceAutocomplete: Tombstone<'`ReferenceAutocomplete` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, set `options.disableNew` or `options.creationTypeFilter` on the reference field. The other provider options have no public replacement. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const ReferenceInputOptionsProvider: Tombstone<'`ReferenceInputOptionsProvider` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, use `Card` from `@sanity/ui` with a 36px minimum height. You lose the selected tone. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const ReferenceInputPreviewCard: Tombstone<'`ReferenceInputPreviewCard` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, format with `Intl.RelativeTimeFormat` using the locale from `useCurrentLocale` from `sanity/i18n`, and refresh it on a timer. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const RelativeTime: Tombstone<'`RelativeTime` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, read `metadata.releaseType` with `client.releases.get` through `useClient` from `sanity`, and draw the icon with `@sanity/icons`. Outside auto-updating Studios, `useActiveReleases` from `@sanity/sdk-react` also works. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const ReleaseAvatar: Tombstone<'`ReleaseAvatar` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver`. To migrate, read `metadata.releaseType` with `client.releases.get` through `useClient` from `sanity`, and draw the icon with `@sanity/icons`. Outside auto-updating Studios, `useActiveReleases` from `@sanity/sdk-react` also works. This export is `@internal` and can change or disappear in any release.
 */
export declare const ReleaseAvatarIcon: Tombstone<'`ReleaseAvatarIcon` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver`.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, read `metadata.title` with `client.releases.get` through `useClient` from `sanity`. You add the truncation and fallback title. Outside auto-updating Studios, `useActiveReleases` from `@sanity/sdk-react` also works. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const ReleaseTitle: Tombstone<'`ReleaseTitle` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, render the beta `StudioNavbar` from `sanity`, or call `renderDefault` in a custom navbar. You get the whole navbar, not the releases menu alone. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const ReleasesNav: Tombstone<'`ReleasesNav` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, pass errors to the beta `useStudioErrorHandler` from `sanity`, which shows the dialog for you. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const RequestErrorDialog: Tombstone<'`RequestErrorDialog` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const Resizable: Tombstone<'`Resizable` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const ResourceCacheProvider: Tombstone<'`ResourceCacheProvider` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, use `Button` from `@sanity/ui` with your own label. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const RevertChangesButton: Tombstone<'`RevertChangesButton` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, use `Dialog` or `Popover` from `@sanity/ui` with your own confirm and cancel buttons. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const RevertChangesConfirmDialog: Tombstone<'`RevertChangesConfirmDialog` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, build patches with `set`, `unset`, `setIfMissing`, `insert`, `inc`, `dec`, `diffMatchPatch`, and `PatchEvent` from `sanity`. You cannot brand-check patches yourself. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const SANITY_PATCH_TYPE: Tombstone<'`SANITY_PATCH_TYPE` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, call `props.renderDefault` in a preview component, or render the beta `DefaultPreview` from `sanity` and resolve media yourself. Outside auto-updating Studios, `useDocumentPreview` from `@sanity/sdk-react` also works. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const SanityDefaultPreview: Tombstone<'`SanityDefaultPreview` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
// Code deleted in #16702: remove legacy scheduled publishing.
/**
 * @deprecated Removed in v7. Use `ScheduleAction` from `@sanity/scheduled-publishing` instead: legacy scheduled publishing is that plugin now, so install it and add `scheduledPublishing()` to `plugins`.
 */
export declare const ScheduleAction: Tombstone<'`ScheduleAction` was removed from `sanity` in v7. Use `ScheduleAction` from `@sanity/scheduled-publishing` instead.'>
// Code deleted in #16702: remove legacy scheduled publishing.
/**
 * @deprecated Removed in v7. Use `ScheduledBadge` from `@sanity/scheduled-publishing` instead: legacy scheduled publishing is that plugin now, so install it and add `scheduledPublishing()` to `plugins`.
 */
export declare const ScheduledBadge: Tombstone<'`ScheduledBadge` was removed from `sanity` in v7. Use `ScheduledBadge` from `@sanity/scheduled-publishing` instead.'>
// Code deleted in #16702: remove legacy scheduled publishing.
/**
 * @deprecated Removed in v7. Use `ScheduledPublishingPluginOptions` from `@sanity/scheduled-publishing` instead: legacy scheduled publishing is that plugin now, so pass the options to `scheduledPublishing()` in `plugins` rather than to the workspace's `scheduledPublishing` option.
 */
export type ScheduledPublishingPluginOptions =
  Tombstone<'`ScheduledPublishingPluginOptions` was removed from `sanity` in v7. Use `ScheduledPublishingPluginOptions` from `@sanity/scheduled-publishing` instead.'> & {}
// Code deleted in #16702: remove legacy scheduled publishing.
/**
 * @deprecated Removed in v7. Delete the usage: it held Studio state for legacy scheduled publishing, which is the `@sanity/scheduled-publishing` plugin now.
 */
export declare const SchedulesContext: Tombstone<'`SchedulesContext` was removed from `sanity` in v7. Delete the usage.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/cli`. To migrate, call `getSchemaValidation` on the beta `getStudioCliTooling` from `sanity/cli`. There is no class to check with `instanceof`. Import `{SchemaError}` from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/cli` instead of `sanity`. This export is `@internal` and can change or disappear in any release.
 */
export declare const SchemaError: Tombstone<'`SchemaError` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/cli`.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, use `Box` from `@sanity/ui` with `overflow="auto"`. Change indicators and presence inside it do not follow your scroll. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const ScrollContainer: Tombstone<'`ScrollContainer` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
// Code deleted in #16795: Studio no longer uses it internally.
/**
 * @deprecated Removed in v7. Delete the usage: reading `ScrollContext` from `sanity/_singletons` with `useContext` gives the value its type.
 */
export type ScrollContextValue =
  Tombstone<'`ScrollContextValue` was removed from `sanity` in v7. Delete the usage.'> & {}
// Code deleted in #16795: Studio no longer uses it internally.
/**
 * @deprecated Removed in v7. Delete the usage: type the handler as `(event: Event) => void`.
 */
export type ScrollEventHandler =
  Tombstone<'`ScrollEventHandler` was removed from `sanity` in v7. Delete the usage.'> & {}
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, render the beta `StudioNavbar` from `sanity`, or call `renderDefault` in a custom navbar. You cannot open Studio search from your own button. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const SearchButton: Tombstone<'`SearchButton` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const SearchDialog: Tombstone<'`SearchDialog` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const SearchHeader: Tombstone<'`SearchHeader` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const SearchPopover: Tombstone<'`SearchPopover` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const SearchProvider: Tombstone<'`SearchProvider` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, pair the beta `useDocumentPreviewStore` and `DefaultPreview` from `sanity`. You lose presence and version badges. Outside auto-updating Studios, `useDocumentPreview` from `@sanity/sdk-react` also works. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const SearchResultItemPreview: Tombstone<'`SearchResultItemPreview` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, call `props.renderDefault` on a string or number field with `options.list`. Studio picks a select or radio from `options.layout`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const SelectInput: Tombstone<'`SelectInput` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
// Code deleted in #13545: remove legacy timeline path and beta.eventsAPI.documents option.
/**
 * @deprecated Removed in v7. Use `EventsStore` from `sanity`, which works differently: it holds the document history as events, and `useEventsStore` from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy` returns it, only from code that is loaded lazily. See "Rewrite code that uses removed exports" at https://www.sanity.io/docs/help/v6-to-v7.
 */
export type SelectionState =
  Tombstone<'`SelectionState` was removed from `sanity` in v7. Use `EventsStore` from `sanity`, which works differently.'> & {}
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const SingleDocReleaseProvider: Tombstone<'`SingleDocReleaseProvider` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Removed in v7. Delete the usage, or declare the type yourself: Studio no longer uses it, so its code was deleted.
 */
export type Size =
  Tombstone<'`Size` was removed from `sanity` in v7. Delete the usage, or declare the type yourself.'> & {}
// Code deleted in #17028: remove workspace sources.
/**
 * @deprecated Removed in v7. Use `Workspace` from `sanity` instead: each workspace is a single source now, with the same properties. A workspace's `unstable_sources` entries move onto the workspace itself, and a source that pointed at a different project or dataset becomes another workspace, with its own `name` and `basePath`.
 */
export type Source =
  Tombstone<'`Source` was removed from `sanity` in v7. Use `Workspace` from `sanity` instead.'> & {}
/**
 * @deprecated Removed in v7. Use `WorkspaceClientOptions` from `sanity` instead, the same options under the workspace's name. `Parameters<Workspace['getClient']>[0]` names the same type on v6 and v7.
 */
export type SourceClientOptions =
  Tombstone<"`SourceClientOptions` was removed from `sanity` in v7. Use `WorkspaceClientOptions` from `sanity` instead, the same options under the workspace's name."> & {}
// Code deleted in #17028: remove workspace sources.
/**
 * @deprecated Removed in v7. Use `WorkspaceOptions` from `sanity` instead: its options are part of the workspace options now.
 */
export type SourceOptions =
  Tombstone<'`SourceOptions` was removed from `sanity` in v7. Use `WorkspaceOptions` from `sanity` instead.'> & {}
// Code deleted in #17028: remove workspace sources.
/**
 * @deprecated Removed in v7. Delete the usage: it already needed an enclosing workspace on v6, and each workspace is a single source now. To provide another workspace, use `WorkspaceProvider` from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`, only from code that is loaded lazily.
 */
export declare const SourceProvider: Tombstone<'`SourceProvider` was removed from `sanity` in v7. Delete the usage.'>
// Code deleted in #17028: remove workspace sources.
/**
 * @deprecated Removed in v7. Delete the usage with the `SourceProvider` wrapper: each workspace is a single source now. To type the props of `WorkspaceProvider`, use `WorkspaceProviderProps` from `sanity`.
 */
export type SourceProviderProps =
  Tombstone<'`SourceProviderProps` was removed from `sanity` in v7. Delete the usage with the `SourceProvider` wrapper.'> & {}
/**
 * @deprecated Moved to `sanity/i18n`. Import `{StaticLocaleResourceBundle}` from `sanity/i18n` instead of `sanity`.
 */
export type StaticLocaleResourceBundle =
  Tombstone<'`StaticLocaleResourceBundle` moved from `sanity` to `sanity/i18n`.'> & {}
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const StudioAnnouncementsCard: Tombstone<'`StudioAnnouncementsCard` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const StudioAnnouncementsDialog: Tombstone<'`StudioAnnouncementsDialog` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const StudioDiagnosticsBridge: Tombstone<'`StudioDiagnosticsBridge` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const StudioFeedbackDialog: Tombstone<'`StudioFeedbackDialog` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const StudioFeedbackProvider: Tombstone<'`StudioFeedbackProvider` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, set `studio.components.layout` in `defineConfig` and call `renderDefault`, typed by the beta `LayoutProps` from `sanity`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const StudioLayoutComponent: Tombstone<'`StudioLayoutComponent` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, set `studio.components.toolMenu` in `defineConfig` and call `renderDefault`, typed by the beta `ToolMenuProps` from `sanity`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const StudioToolMenu: Tombstone<'`StudioToolMenu` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/i18n`. Import `{TFunction}` from `sanity/i18n` instead of `sanity`.
 */
export type TFunction = Tombstone<'`TFunction` moved from `sanity` to `sanity/i18n`.'> & {}
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const TIMELINE_ITEM_I18N_KEY_MAPPING: Tombstone<'`TIMELINE_ITEM_I18N_KEY_MAPPING` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, set `options.layout: 'tags'` on an array of strings and call `props.renderDefault`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const TagsArrayInput: Tombstone<'`TagsArrayInput` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, render `TextInput` from `@sanity/ui` with `type="tel"` in a custom string input typed by `StringInputProps` from `sanity`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const TelephoneInput: Tombstone<'`TelephoneInput` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, render the beta `DefaultPreview` from `sanity` with `title`, `subtitle`, and `media`. You lose the template description line. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const TemplatePreview: Tombstone<'`TemplatePreview` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, call `props.renderDefault` on a `text` field, or render `TextArea` from `@sanity/ui`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const TextInput: Tombstone<'`TextInput` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver`. To migrate, render `Text` from `@sanity/ui` with the color `var(--card-badge-<tone>-fg-color)`. This export is `@internal` and can change or disappear in any release.
 */
export declare const TextWithTone: Tombstone<'`TextWithTone` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver`.'>
// Code deleted in #16795: Studio no longer uses it internally.
/**
 * @deprecated Removed in v7. Use `RelativeTimeOptions` from `sanity`, which works differently: its `agoSuffix` option is called `useTemporalPhrase`.
 */
export type TimeAgoOpts =
  Tombstone<'`TimeAgoOpts` was removed from `sanity` in v7. Use `RelativeTimeOptions` from `sanity`, which works differently.'> & {}
// Code deleted in #13545: remove legacy timeline path and beta.eventsAPI.documents option.
/**
 * @deprecated Removed in v7. Use `useEventsStore` from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`, which works differently: document history always comes from the events API, as `events` with `loading` and `loadMoreEvents`, instead of timeline chunks. Import it only from code that is loaded lazily, and type it with `EventsStore` from `sanity`. See "Rewrite code that uses removed exports" at https://www.sanity.io/docs/help/v6-to-v7.
 */
export declare const Timeline: Tombstone<'`Timeline` was removed from `sanity` in v7. Use `useEventsStore` from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`, which works differently. Import from that entry only in lazily loaded code.'>
// Code deleted in #13545: remove legacy timeline path and beta.eventsAPI.documents option.
/**
 * @deprecated Removed in v7. Use `useEventsStore` from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`, which works differently: document history always comes from the events API, as `events` with `loading` and `loadMoreEvents`, instead of timeline chunks. Import it only from code that is loaded lazily, and type it with `EventsStore` from `sanity`. See "Rewrite code that uses removed exports" at https://www.sanity.io/docs/help/v6-to-v7.
 */
export declare const TimelineController: Tombstone<'`TimelineController` was removed from `sanity` in v7. Use `useEventsStore` from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`, which works differently. Import from that entry only in lazily loaded code.'>
// Code deleted in #13545: remove legacy timeline path and beta.eventsAPI.documents option.
/**
 * @deprecated Removed in v7. Use `EventsStore` from `sanity`, which works differently: it holds the document history as events, and `useEventsStore` from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy` returns it, only from code that is loaded lazily. See "Rewrite code that uses removed exports" at https://www.sanity.io/docs/help/v6-to-v7.
 */
export type TimelineControllerOptions =
  Tombstone<'`TimelineControllerOptions` was removed from `sanity` in v7. Use `EventsStore` from `sanity`, which works differently.'> & {}
// Code deleted in #13545: remove legacy timeline path and beta.eventsAPI.documents option.
/**
 * @deprecated Removed in v7. Use `EventsStore` from `sanity`, which works differently: it holds the document history as events, and `useEventsStore` from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy` returns it, only from code that is loaded lazily. See "Rewrite code that uses removed exports" at https://www.sanity.io/docs/help/v6-to-v7.
 */
export type TimelineOptions =
  Tombstone<'`TimelineOptions` was removed from `sanity` in v7. Use `EventsStore` from `sanity`, which works differently.'> & {}
// Code deleted in #13545: remove legacy timeline path and beta.eventsAPI.documents option.
/**
 * @deprecated Removed in v7. Use `EventsStore` from `sanity`, which works differently: it holds the document history as events, and `useEventsStore` from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy` returns it, only from code that is loaded lazily. See "Rewrite code that uses removed exports" at https://www.sanity.io/docs/help/v6-to-v7.
 */
export type TimelineState =
  Tombstone<'`TimelineState` was removed from `sanity` in v7. Use `EventsStore` from `sanity`, which works differently.'> & {}
// Code deleted in #13545: remove legacy timeline path and beta.eventsAPI.documents option.
/**
 * @deprecated Removed in v7. Use `EventsStore` from `sanity`, which works differently: it holds the document history as events, and `useEventsStore` from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy` returns it, only from code that is loaded lazily. See "Rewrite code that uses removed exports" at https://www.sanity.io/docs/help/v6-to-v7.
 */
export type TimelineStore =
  Tombstone<'`TimelineStore` was removed from `sanity` in v7. Use `EventsStore` from `sanity`, which works differently.'> & {}
// Code deleted in #16795: Studio no longer uses it internally.
/**
 * @deprecated Removed in v7. Use `ToastParams` from `@sanity/ui/toast` instead.
 */
export type ToastParams =
  Tombstone<'`ToastParams` was removed from `sanity` in v7. Use `ToastParams` from `@sanity/ui/toast` instead.'> & {}
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, wrap the disabled element in a `<div>` inside `Tooltip` from `@sanity/ui`. You set Studio's tooltip defaults yourself. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const TooltipOfDisabled: Tombstone<'`TooltipOfDisabled` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
// Code deleted in #13545: remove legacy timeline path and beta.eventsAPI.documents option.
/**
 * @deprecated Removed in v7. Use `EventsStore` from `sanity`, which works differently: it holds the document history as events, and `useEventsStore` from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy` returns it, only from code that is loaded lazily. `sanity/migrate` exports an unrelated `Transaction` for migrations. See "Rewrite code that uses removed exports" at https://www.sanity.io/docs/help/v6-to-v7.
 */
export type Transaction =
  Tombstone<'`Transaction` was removed from `sanity` in v7. Use `EventsStore` from `sanity`, which works differently.'> & {}
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, wrap `props.onChange` in a custom input, pass it to `props.renderDefault`, and build patches with `PatchEvent` from `sanity`. Nested fields bypass your wrapper. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const TransformPatches: Tombstone<'`TransformPatches` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/i18n`. Import `{Translate}` from `sanity/i18n` instead of `sanity`.
 */
export declare const Translate: Tombstone<'`Translate` moved from `sanity` to `sanity/i18n`.'>
/**
 * @deprecated Moved to `sanity/i18n`. Import `{TranslateComponentMap}` from `sanity/i18n` instead of `sanity`.
 */
export type TranslateComponentMap =
  Tombstone<'`TranslateComponentMap` moved from `sanity` to `sanity/i18n`.'> & {}
/**
 * @deprecated Moved to `sanity/i18n`. Import `{TranslationProps}` from `sanity/i18n` instead of `sanity`.
 */
export type TranslationProps =
  Tombstone<'`TranslationProps` moved from `sanity` to `sanity/i18n`.'> & {}
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, call `props.renderDefault`, or render the beta `ArrayOfObjectsInput` or `ArrayOfPrimitivesInput` from `sanity`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const UniversalArrayInput: Tombstone<'`UniversalArrayInput` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, pass `readOnly` to `props.renderDefault`, or render `PortableTextInput` from `sanity` with `readOnly`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const UpdateReadOnlyPlugin: Tombstone<'`UpdateReadOnlyPlugin` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const UpsellDescriptionSerializer: Tombstone<'`UpsellDescriptionSerializer` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const UpsellDialogDismissed: Tombstone<'`UpsellDialogDismissed` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const UpsellDialogLearnMoreCtaClicked: Tombstone<'`UpsellDialogLearnMoreCtaClicked` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const UpsellDialogUpgradeCtaClicked: Tombstone<'`UpsellDialogUpgradeCtaClicked` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const UpsellDialogViewed: Tombstone<'`UpsellDialogViewed` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, call `props.renderDefault` on a `url` field, or render `TextInput` from `@sanity/ui` with `type="url"`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const UrlInput: Tombstone<'`UrlInput` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
// Code deleted in #16795: Studio no longer uses it internally.
/**
 * @deprecated Removed in v7. Delete the usage, or declare the type yourself: Studio no longer uses it, so its code was deleted.
 */
export type UseFeedbackReturn =
  Tombstone<'`UseFeedbackReturn` was removed from `sanity` in v7. Delete the usage, or declare the type yourself.'> & {}
// Code deleted in #16795: Studio no longer uses it internally.
/**
 * @deprecated Removed in v7. Delete the usage, or declare the type yourself: Studio no longer uses it, so its code was deleted.
 */
export type UseInStudioFeedbackReturn =
  Tombstone<'`UseInStudioFeedbackReturn` was removed from `sanity` in v7. Delete the usage, or declare the type yourself.'> & {}
/**
 * @deprecated Moved to `sanity/i18n`. Import `{UseTranslationOptions}` from `sanity/i18n` instead of `sanity`.
 */
export type UseTranslationOptions =
  Tombstone<'`UseTranslationOptions` moved from `sanity` to `sanity/i18n`.'> & {}
/**
 * @deprecated Moved to `sanity/i18n`. Import `{UseTranslationResponse}` from `sanity/i18n` instead of `sanity`.
 */
export type UseTranslationResponse =
  Tombstone<'`UseTranslationResponse` moved from `sanity` to `sanity/i18n`.'> & {}
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, render the beta `StudioProvider` or `Studio` from `sanity`, which set up user colors. You cannot pass a custom manager. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const UserColorManagerProvider: Tombstone<'`UserColorManagerProvider` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver`. To migrate, call `useClient` from `sanity` with `apiVersion: 'v2025-08-18'`. Outside auto-updating Studios, `useClient` from `@sanity/sdk-react` also works. This export is `@internal` and can change or disappear in any release.
 */
export declare const VARIANTS_STUDIO_CLIENT_OPTIONS: Tombstone<'`VARIANTS_STUDIO_CLIENT_OPTIONS` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver`.'>
/**
 * @deprecated Moved to `@sanity/client/csm`. Import `{VERSION_FOLDER}` from `@sanity/client/csm` instead of `sanity`.
 */
export declare const VERSION_FOLDER: Tombstone<'`VERSION_FOLDER` moved from `sanity` to `@sanity/client/csm`.'>
// Code deleted in #16890: Studio no longer uses it internally.
/**
 * @deprecated Removed in v7. Delete the usage, or declare the type yourself: Studio no longer uses it, so its code was deleted.
 */
export type ValidationLocaleResourceKeys =
  Tombstone<'`ValidationLocaleResourceKeys` was removed from `sanity` in v7. Delete the usage, or declare the type yourself.'> & {}
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const ValueError: Tombstone<'`ValueError` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const VersionChip: Tombstone<'`VersionChip` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, render `Badge` from `@sanity/ui` with a `tone`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const VersionInlineBadge: Tombstone<'`VersionInlineBadge` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const VirtualizerScrollInstanceProvider: Tombstone<'`VirtualizerScrollInstanceProvider` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, render the beta `StudioProvider` or `Studio`, or `renderStudio` from `sanity`. No public hook reads the visible workspaces. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const VisibleWorkspacesProvider: Tombstone<'`VisibleWorkspacesProvider` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
// Code deleted in #16297: Studio never read it.
/**
 * @deprecated Removed in v7. Use `CrossDatasetReferenceValue` from `sanity` instead, which has an optional `_weak`.
 */
export type WeakCrossDatasetReferenceValue =
  Tombstone<'`WeakCrossDatasetReferenceValue` was removed from `sanity` in v7. Use `CrossDatasetReferenceValue` from `sanity` instead, which has an optional `_weak`.'> & {}
// Code deleted in #16512: remove WithReferringDocuments and hook-collection exports.
/**
 * @deprecated Removed in v7. Use the `useReferringDocuments` hook from `sanity`, which works differently: it returns `{isLoading, referringDocuments}` instead of rendering children, and only `_id` and `_type` unless you pass `[]` as its second argument. See "Rewrite code that uses removed exports" at https://www.sanity.io/docs/help/v6-to-v7.
 */
export declare const WithReferringDocuments: Tombstone<'`WithReferringDocuments` was removed from `sanity` in v7. Use the `useReferringDocuments` hook from `sanity`, which works differently.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, render the beta `StudioProvider` or `Studio` from `sanity`, which load the workspace. You cannot pass custom loading or config error components. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const WorkspaceLoader: Tombstone<'`WorkspaceLoader` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, render the beta `StudioProvider` or `Studio`, and read the workspace with `useWorkspace` from `sanity`. You cannot inject your own workspace object. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const WorkspaceProvider: Tombstone<'`WorkspaceProvider` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, render the beta `StudioProvider` or `Studio`, or `renderStudio` from `sanity`. No public hook lists all workspaces. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const WorkspacesProvider: Tombstone<'`WorkspacesProvider` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
// Code deleted in #16795: Studio no longer uses it internally.
/**
 * @deprecated Removed in v7. Delete the usage: it only provided the defaults `ZIndexContext` already has.
 */
export declare const ZIndexProvider: Tombstone<'`ZIndexProvider` was removed from `sanity` in v7. Delete the usage.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, pass an `auth` object with `loginMethod`, `redirectOnSingle`, and `providers` to `defineConfig` from `sanity`. For a custom auth client, implement the beta `AuthStore` interface. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const _createAuthStore: Tombstone<'`_createAuthStore` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, look the type up with `useSchema` and check it with `isDocumentSchemaType` from `sanity`. It works on compiled types, not raw definitions. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const _isCustomDocumentTypeDefinition: Tombstone<'`_isCustomDocumentTypeDefinition` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const _isSanityDocumentTypeDefinition: Tombstone<'`_isSanityDocumentTypeDefinition` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, walk `schemaType.type` recursively, typed by `SchemaType` from `sanity` or `@sanity/types`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const _isType: Tombstone<'`_isType` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const asLoadable: Tombstone<'`asLoadable` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, set `document.comments.enabled` in `defineConfig` and Studio draws the comment highlights. You cannot customize them. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const buildCommentRangeDecorations: Tombstone<'`buildCommentRangeDecorations` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const buildRangeDecorationSelectionsFromComments: Tombstone<'`buildRangeDecorationSelectionsFromComments` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const buildTextSelectionFromFragment: Tombstone<'`buildTextSelectionFromFragment` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const catchWithCount: Tombstone<'`catchWithCount` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver`. To migrate, read with `pair.editState` on the beta `useDocumentStore` from `sanity` and write with `client.patch` through `useClient`. You lose optimistic buffering. Outside auto-updating Studios, `useDocument` and `useEditDocument` from `@sanity/sdk-react` also work. This export is `@internal` and can change or disappear in any release.
 */
export declare const checkoutPair: Tombstone<'`checkoutPair` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver`.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const classifyConfigError: Tombstone<'`classifyConfigError` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, pass errors to `attempt` or `handle` on the beta `useStudioErrorHandler` from `sanity`. You do not get the classification object. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const classifyRequestError: Tombstone<'`classifyRequestError` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver`. To migrate, group hits by ID with `getPublishedId`, `isDraftId`, and `isVersionId` from `@sanity/id-utils`. This export is `@internal` and can change or disappear in any release.
 */
export declare const collate: Tombstone<'`collate` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver`.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const compileFieldPath: Tombstone<'`compileFieldPath` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, call `client.listen` through `useClient` from `sanity` with `events: ['welcome', 'reconnect', 'mutation']`. It opens its own listener. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const connectionState: Tombstone<'`connectionState` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
// Superseded in #16046: remove the createAuthStore export.
/**
 * @deprecated Removed in v7. Use the workspace `auth` config key instead: pass it the same options directly, without `projectId` and `dataset`.
 */
export declare const createAuthStore: Tombstone<'`createAuthStore` was removed from `sanity` in v7. Use the workspace `auth` config key instead.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, read with `pair.editState` on the beta `useDocumentStore` from `sanity` and write through `useClient`. Outside auto-updating Studios, `useDocument` and `useEditDocument` from `@sanity/sdk-react` also work. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const createBufferedDocument: Tombstone<'`createBufferedDocument` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
// Code deleted in #16633: move config and schema tooling to internals and remove createConfig and createPlugin.
/**
 * @deprecated Removed in v7. Use `defineConfig` from `sanity` instead: `export default defineConfig({…})`.
 */
export declare const createConfig: Tombstone<'`createConfig` was removed from `sanity` in v7. Use `defineConfig` from `sanity` instead.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, call `client.listen` through `useClient` from `sanity` with `events: ['welcome', 'reconnect']`, and watch the browser's online and offline events. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const createConnectionStatusStore: Tombstone<'`createConnectionStatusStore` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/cli`. To migrate, call `createDefaultIcon` on the beta `getStudioCliTooling` from `sanity/cli`. It is async. Import `{createDefaultIcon}` from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/cli` instead of `sanity`. This export is `@internal` and can change or disappear in any release.
 */
export declare const createDefaultIcon: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, use the beta `useDocumentPreviewStore` from `sanity`. Outside auto-updating Studios, `useDocumentPreview` from `@sanity/sdk-react` also works. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const createDocumentPreviewStore: Tombstone<'`createDocumentPreviewStore` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, use the beta `useDocumentStore` from `sanity`. Outside auto-updating Studios, `useDocument` and `useEditDocument` from `@sanity/sdk-react` also work. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const createDocumentStore: Tombstone<'`createDocumentStore` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
// Code deleted in #16795: Studio no longer uses it internally.
/**
 * @deprecated Removed in v7. Use `getDraftId` from `sanity` instead: copy the document with `_id: getDraftId(document._id)`.
 */
export declare const createDraftFrom: Tombstone<'`createDraftFrom` was removed from `sanity` in v7. Use `getDraftId` from `sanity` instead.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, call `checkDocumentPermission` on `useGrantsStore` from `sanity`. Outside auto-updating Studios, `useDocumentPermissions` from `@sanity/sdk-react` also works. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const createGrantsStore: Tombstone<'`createGrantsStore` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const createHistoryStore: Tombstone<'`createHistoryStore` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver`. This export is `@internal` and can change or disappear in any release.
 */
export declare const createHookFromObservableFactory: Tombstone<'`createHookFromObservableFactory` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver`.'>
// Code deleted in #16109: remove the deprecated legacy key-value store.
/**
 * @deprecated Removed in v7. There is no replacement: the legacy key-value store is gone, so store the values yourself. See "Rewrite code that uses removed exports" at https://www.sanity.io/docs/help/v6-to-v7.
 */
export declare const createKeyValueStore: Tombstone<'`createKeyValueStore` was removed from `sanity` in v7. There is no replacement.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, implement the beta `AuthStore` interface from `sanity` with `of` from `rxjs`, and pass it to `auth` in `defineConfig`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const createMockAuthStore: Tombstone<'`createMockAuthStore` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, read with `pair.editState` on the beta `useDocumentStore` from `sanity` and write through `useClient`. Outside auto-updating Studios, `useDocument` and `useEditDocument` from `@sanity/sdk-react` also work. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const createObservableBufferedDocument: Tombstone<'`createObservableBufferedDocument` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, write a small pub/sub typed by the beta `PatchChannel` and `PatchMsg` from `sanity`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const createPatchChannel: Tombstone<'`createPatchChannel` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
// Code deleted in #16633: move config and schema tooling to internals and remove createConfig and createPlugin.
/**
 * @deprecated Removed in v7. Use `definePlugin` from `sanity` instead: `export const myPlugin = definePlugin((options) => ({…}))`.
 */
export declare const createPlugin: Tombstone<'`createPlugin` was removed from `sanity` in v7. Use `definePlugin` from `sanity` instead.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, use the beta `usePresenceStore` from `sanity`. Outside auto-updating Studios, `usePresence` from `@sanity/sdk-react` also works. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const createPresenceStore: Tombstone<'`createPresenceStore` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, call `client.request` through `useClient` from `sanity` with the `/projects/<projectId>` and `/projects/<projectId>/datasets` URLs. Outside auto-updating Studios, `useProject` and `useDatasets` from `@sanity/sdk-react` also work. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const createProjectStore: Tombstone<'`createProjectStore` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
// Code deleted in #16795: Studio no longer uses it internally.
/**
 * @deprecated Removed in v7. Use `getPublishedId` from `sanity` instead: copy the document with `_id: getPublishedId(document._id)`.
 */
export declare const createPublishedFrom: Tombstone<'`createPublishedFrom` was removed from `sanity` in v7. Use `getPublishedId` from `sanity` instead.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, use the beta `useStudioErrorHandler` from `sanity`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const createRequestErrorChannel: Tombstone<'`createRequestErrorChannel` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const createSWR: Tombstone<'`createSWR` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/media-library`. Import `{createSanityMediaLibraryFileSource}` from `sanity/media-library` instead of `sanity`.
 */
export declare const createSanityMediaLibraryFileSource: Tombstone<'`createSanityMediaLibraryFileSource` moved from `sanity` to `sanity/media-library`.'>
/**
 * @deprecated Moved to `sanity/media-library`. Import `{createSanityMediaLibraryImageSource}` from `sanity/media-library` instead of `sanity`.
 */
export declare const createSanityMediaLibraryImageSource: Tombstone<'`createSanityMediaLibraryImageSource` moved from `sanity` to `sanity/media-library`.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver`. To migrate outside auto-updating Studios, use `useDocuments` from `@sanity/sdk-react` with a `search` string. It returns document handles. This export is `@internal` and can change or disappear in any release.
 */
export declare const createSearch: Tombstone<'`createSearch` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver`.'>
// Code deleted in #17028: remove workspace sources.
/**
 * @deprecated Removed in v7. Use `createWorkspaceFromConfig` from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy` instead, only from code that is loaded lazily: it takes the same options and returns the workspace, which is its single source now.
 */
export declare const createSourceFromConfig: Tombstone<'`createSourceFromConfig` was removed from `sanity` in v7. Use `createWorkspaceFromConfig` from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy` instead, only from code that is loaded lazily.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, render the beta `UserAvatar` from `sanity` with a user ID, which shows the user's Studio color but does not return the color value. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const createUserColorManager: Tombstone<'`createUserColorManager` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, call `useClient` from `sanity` and fetch the user with `client.users.getById(userId)`, which returns the client's user shape. Outside auto-updating Studios, `useUser` from `@sanity/sdk-react` also works. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const createUserStore: Tombstone<'`createUserStore` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, call the beta `getStudioCliTooling` from `sanity/cli` and pass your config to `tooling.resolveWorkspaces`, which returns an array of workspaces. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const createWorkspaceFromConfig: Tombstone<'`createWorkspaceFromConfig` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, use `fromString` from `@sanity/util/paths`, which keeps dot-separated numeric segments like `a.0` as strings. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const decodePath: Tombstone<'`decodePath` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver`. To migrate, pass a function to `i18n.locales` in `defineConfig` and read the `en-US` entry from the previous locales. This export is `@internal` and can change or disappear in any release.
 */
export declare const defaultLocale: Tombstone<'`defaultLocale` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver`.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, call `props.renderDefault(props)` in your annotation component, which also runs other plugins' annotation components. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const defaultRenderAnnotation: Tombstone<'`defaultRenderAnnotation` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, call `props.renderDefault(props)` in your block component, which also runs other plugins' block components. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const defaultRenderBlock: Tombstone<'`defaultRenderBlock` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, call `props.renderDefault(props)` in your field component, which also runs other plugins' field components. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const defaultRenderField: Tombstone<'`defaultRenderField` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, call `props.renderDefault(props)` in your inline block component, which also runs other plugins' inline block components. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const defaultRenderInlineBlock: Tombstone<'`defaultRenderInlineBlock` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, call `props.renderDefault(props)` in your input component, which also runs other plugins' input components. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const defaultRenderInput: Tombstone<'`defaultRenderInput` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, call `props.renderDefault(props)` in your item component, which also runs other plugins' item components. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const defaultRenderItem: Tombstone<'`defaultRenderItem` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, call `props.renderDefault(props)` in your preview component, which also runs other plugins' preview components. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const defaultRenderPreview: Tombstone<'`defaultRenderPreview` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, pass a function to `schema.templates` in `defineConfig` and find the template whose `id` matches the type name. Singleton-only types have no default template there. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const defaultTemplateForType: Tombstone<'`defaultTemplateForType` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, pass a function to `schema.templates` in `defineConfig`, which receives the default templates without singleton-only types. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const defaultTemplatesForSchema: Tombstone<'`defaultTemplatesForSchema` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, use `studioTheme` from `@sanity/ui`, which is deprecated. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const defaultTheme: Tombstone<'`defaultTheme` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/i18n`. Import `{defineLocaleResourceBundle}` from `sanity/i18n` instead of `sanity`.
 */
export declare const defineLocaleResourceBundle: Tombstone<'`defineLocaleResourceBundle` moved from `sanity` to `sanity/i18n`.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver`. To migrate, pass a plain object to `defineLocaleResourceBundle` from `sanity/i18n`. This export is `@internal` and can change or disappear in any release.
 */
export declare const defineLocalesResources: Tombstone<'`defineLocalesResources` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver`.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const defineSearchMachine: Tombstone<'`defineSearchMachine` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate outside auto-updating Studios, use `useDocumentSyncStatus` from `@sanity/sdk-react`, which does not see Studio's pending edits. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const deriveDocumentSyncState: Tombstone<'`deriveDocumentSyncState` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, pass your field actions to `document.unstable_fieldActions` in `defineConfig` or `definePlugin`, and Studio runs the reducer. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const documentFieldActionsReducer: Tombstone<'`documentFieldActionsReducer` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, call the beta `useDocumentStore` from `sanity` and use `pair.editState(publishedId, typeName)`. Outside auto-updating Studios, `useDocument` from `@sanity/sdk-react` also works. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const editState: Tombstone<'`editState` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, call `useClient` from `sanity` and run the operation with `client.action`, which bypasses Studio's document store. Outside auto-updating Studios, `useApplyDocumentActions` from `@sanity/sdk-react` also works. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const emitOperation: Tombstone<'`emitOperation` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const emptyValuesByType: Tombstone<'`emptyValuesByType` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, use `toString` from `@sanity/util/paths`, which writes non-identifier field names as `.my-field` where `encodePath` wrote `['my-field']`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const encodePath: Tombstone<'`encodePath` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, build the value as `variant:${getVariantId(variantId)}` with `getVariantId` from `@sanity/id-utils`. The link format is not a public contract. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const encodeVariantLinkParam: Tombstone<'`encodeVariantLinkParam` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const escapeField: Tombstone<'`escapeField` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, call `useCurrentUser` from `sanity` and pass `{currentUser}` to the workspace's `hidden` function, which skips the internal's error handling. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const evaluateWorkspaceHidden: Tombstone<'`evaluateWorkspaceHidden` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const fieldNeedsEscape: Tombstone<'`fieldNeedsEscape` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const filterVariantsForSearch: Tombstone<'`filterVariantsForSearch` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, use `Array.prototype.findIndex` with `isKeyedObject` from `@sanity/types` to match key segments. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const findIndex: Tombstone<'`findIndex` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const flattenConfig: Tombstone<'`flattenConfig` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, use `useDateTimeFormat` from `sanity`, which formats absolute dates and drops relative wording like "tomorrow". Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const formatRelativeLocale: Tombstone<'`formatRelativeLocale` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, format the release's `publishedAt`, `publishAt`, or `metadata.intendedPublishAt` with `useDateTimeFormat` from `sanity`, which drops relative wording. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const formatRelativeLocalePublishDate: Tombstone<'`formatRelativeLocalePublishDate` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const fromMutationPatches: Tombstone<'`fromMutationPatches` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/cli`. To migrate, call the beta `getStudioCliTooling` from `sanity/cli` and use `tooling.generateStudioManifest`. Import `{generateStudioManifest}` from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/cli` instead of `sanity`. This export is `@internal` and can change or disappear in any release.
 */
export declare const generateStudioManifest: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const getAnnotationAtPath: Tombstone<'`getAnnotationAtPath` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const getAnnotationColor: Tombstone<'`getAnnotationColor` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, check the error with `isHttpError` from `@sanity/client` and read `err.response.body.errorCode`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const getApiErrorCode: Tombstone<'`getApiErrorCode` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, render the beta `DateTimeInput` from `sanity`, which supplies its own calendar labels. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const getCalendarLabels: Tombstone<'`getCalendarLabels` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Removed in v7. Use `getConfigContextFromWorkspace` from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy` instead, only from code that is loaded lazily: pass it the workspace in place of the source, and it returns the same `ConfigContext`.
 */
export declare const getConfigContextFromSource: Tombstone<'`getConfigContextFromSource` was removed from `sanity` in v7. Use `getConfigContextFromWorkspace` from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy` instead, only from code that is loaded lazily.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const getCreatableVariantTarget: Tombstone<'`getCreatableVariantTarget` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver`. This export is `@internal` and can change or disappear in any release.
 */
export declare const getDefaultVariant: Tombstone<'`getDefaultVariant` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver`.'>
// Code deleted in #16794: Studio no longer uses it internally.
/**
 * @deprecated Removed in v7. There is no replacement: Studio no longer uses it, so its code was deleted. See "Rewrite code that uses removed exports" at https://www.sanity.io/docs/help/v6-to-v7.
 */
export declare const getDiffAtPath: Tombstone<'`getDiffAtPath` was removed from `sanity` in v7. There is no replacement.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const getDocumentIdForCanvasLink: Tombstone<'`getDocumentIdForCanvasLink` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate outside auto-updating Studios, use `useDocumentPermissions` from `@sanity/sdk-react` with the beta action creators, such as `publishDocument`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const getDocumentPairPermissions: Tombstone<'`getDocumentPairPermissions` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, call `useGrantsStore` from `sanity` and use `checkDocumentPermission(permission, document)`. Outside auto-updating Studios, `useDocumentPermissions` from `@sanity/sdk-react` also works for stored documents. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const getDocumentValuePermissions: Tombstone<'`getDocumentValuePermissions` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, read `context.versionType` in your `document.actions` resolver. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const getDocumentVersionType: Tombstone<'`getDocumentVersionType` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, read `document._system.variants[0]._ref` and fall back to `document._system.variant._ref` for older documents. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const getDocumentVersionVariantId: Tombstone<'`getDocumentVersionVariantId` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const getErrorMessage: Tombstone<'`getErrorMessage` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, call `onItemOpen`, `onFieldOpen`, `onFieldGroupSelect`, or `onFieldSetExpand` from your input props to open the path directly. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const getExpandOperations: Tombstone<'`getExpandOperations` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver`. To migrate, use `getPublishedId`, `getDraftId`, and `getVersionId` from `@sanity/id-utils`, which take branded IDs. This export is `@internal` and can change or disappear in any release.
 */
export declare const getIdPair: Tombstone<'`getIdPair` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver`.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, call the beta `useDocumentStore` from `sanity` and use `initialValue`, which always uses the workspace's schema and templates. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const getInitialValueStream: Tombstone<'`getInitialValueStream` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, check the item with `isKeyedObject` from `@sanity/types` and read `item._key`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const getItemKey: Tombstone<'`getItemKey` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, check the item with `isKeyedObject` from `@sanity/types` and use `{_key: item._key}`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const getItemKeySegment: Tombstone<'`getItemKeySegment` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const getNamelessWorkspaceIdentifier: Tombstone<'`getNamelessWorkspaceIdentifier` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, call `useClient` from `sanity` and run `client.listen` on the published, draft, and version IDs. Outside auto-updating Studios, `useDocumentEvent` from `@sanity/sdk-react` also works. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const getPairListener: Tombstone<'`getPairListener` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const getPairTarget: Tombstone<'`getPairTarget` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, call `useSchema` from `sanity`, split each `preview.select` value on `.`, and add `_createdAt` and `_updatedAt`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const getPreviewPaths: Tombstone<'`getPreviewPaths` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, call the beta `useDocumentPreviewStore` from `sanity` and use `observeForPreview`, adding the draft fallback yourself. Outside auto-updating Studios, `useDocumentPreview` from `@sanity/sdk-react` also works. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const getPreviewStateObservable: Tombstone<'`getPreviewStateObservable` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, call the beta `useDocumentPreviewStore` from `sanity`, use `observeForPreview`, and fall back to your own value. Outside auto-updating Studios, `useDocumentPreview` from `@sanity/sdk-react` also works. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const getPreviewValueWithFallback: Tombstone<'`getPreviewValueWithFallback` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, call `useClient` from `sanity` and request `/projects/<projectId>/grants` with `client.request`, typing the response yourself. Outside auto-updating Studios, `useDocumentPermissions` from `@sanity/sdk-react` checks single actions. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const getProjectGrants: Tombstone<'`getProjectGrants` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const getProviderTitle: Tombstone<'`getProviderTitle` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, use the beta `getReleaseDocumentId` from `@sanity/sdk`. It needs no SDK provider, so it also works in auto-updating Studios. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const getReleaseDocumentIdFromReleaseId: Tombstone<'`getReleaseDocumentIdFromReleaseId` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver`. To migrate, read `name` from the release document. Outside auto-updating Studios, `useActiveReleases` from `@sanity/sdk-react` also works. This export is `@internal` and can change or disappear in any release.
 */
export declare const getReleaseIdFromReleaseDocumentId: Tombstone<'`getReleaseIdFromReleaseDocumentId` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver`.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const getReleaseTone: Tombstone<'`getReleaseTone` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const getSchemaTypeTitle: Tombstone<'`getSchemaTypeTitle` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, call `useSchema` from `sanity` and filter its types with `isDocumentSchemaType`, skipping `document` and types that start with `sanity.`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const getSearchableTypes: Tombstone<'`getSearchableTypes` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const getSelectedVariant: Tombstone<'`getSelectedVariant` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const getTargetDocument: Tombstone<'`getTargetDocument` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const getTargetScopeId: Tombstone<'`getTargetScopeId` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const getTargetSiblings: Tombstone<'`getTargetSiblings` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate outside auto-updating Studios, use `useDocumentPermissions` from `@sanity/sdk-react` with the beta `createDocument` for each template. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const getTemplatePermissions: Tombstone<'`getTemplatePermissions` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, use `get` from `@sanity/util/paths`, which also reads string segments on arrays. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const getValueAtPath: Tombstone<'`getValueAtPath` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, run the beta `validateDocument` from `sanity` and read markers with the code `value.type-mismatch`. It validates the whole document. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const getValueError: Tombstone<'`getValueError` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const getVariantPublishedSibling: Tombstone<'`getVariantPublishedSibling` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver`. To migrate, use the variant's `metadata.title` and fall back to `getVariantId` from `@sanity/id-utils` on its `_id`. This export is `@internal` and can change or disappear in any release.
 */
export declare const getVariantTitle: Tombstone<'`getVariantTitle` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver`.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const getVariantType: Tombstone<'`getVariantType` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
// Code deleted in #16794: Studio no longer uses it internally.
/**
 * @deprecated Removed in v7. Use `VersionInlineBadge` and `getReleaseTone` from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`, which work differently: render `<VersionInlineBadge $tone={getReleaseTone(release)}>` instead of calling a function that returns a component. Import them only from code that is loaded lazily.
 */
export declare const getVersionInlineBadge: Tombstone<'`getVersionInlineBadge` was removed from `sanity` in v7. Use `VersionInlineBadge` and `getReleaseTone` from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`, which work differently. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, call `useWorkspace` from `sanity` and read `name`, which covers only the active workspace. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const getWorkspaceIdentifier: Tombstone<'`getWorkspaceIdentifier` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const globalScope: Tombstone<'`globalScope` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, call `useGrantsStore` from `sanity` and use `checkDocumentPermission`, which checks the current user only. Outside auto-updating Studios, `useDocumentPermissions` from `@sanity/sdk-react` also works. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const grantsPermissionOn: Tombstone<'`grantsPermissionOn` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const hasCommentMessageValue: Tombstone<'`hasCommentMessageValue` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, call the beta `getDocumentIsInPerspective` from `sanity` for each perspective in the stack. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const idMatchesPerspective: Tombstone<'`idMatchesPerspective` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, read `prev` in a `document.unstable_fieldActions` resolver in `defineConfig`, which starts with the built-in copy and paste actions. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const initialDocumentFieldActions: Tombstone<'`initialDocumentFieldActions` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
// Code deleted in #16794: Studio no longer uses it internally.
/**
 * @deprecated Removed in v7. Use `item.diff.action === 'added'` instead.
 */
export declare const isAddedItemDiff: Tombstone<"`isAddedItemDiff` was removed from `sanity` in v7. Use `item.diff.action === 'added'` instead.">
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, call the beta `readVersionType` from `sanity` on the version stub and compare the result with `'agent'`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const isAgentBundleName: Tombstone<'`isAgentBundleName` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const isArray: Tombstone<'`isArray` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const isAuthStore: Tombstone<'`isAuthStore` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const isBuilder: Tombstone<'`isBuilder` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
// Code deleted in #16795: Studio no longer uses it internally.
/**
 * @deprecated Removed in v7. Use `isCardinalityOneRelease` from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver`, which works differently: it takes a `ReleaseDocument` instead of any value, so first check `_type === 'system.release'`, or use `isReleaseDocument` from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`, only from code that is loaded lazily.
 */
export declare const isCardinalityOnePerspective: Tombstone<'`isCardinalityOnePerspective` was removed from `sanity` in v7. Use `isCardinalityOneRelease` from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver`, which works differently.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver`. To migrate, fetch the release with `client.releases.get` through `useClient` from `sanity` and check `metadata.cardinality === 'one'`. Outside auto-updating Studios, `useActiveReleases` from `@sanity/sdk-react` also works. This export is `@internal` and can change or disappear in any release.
 */
export declare const isCardinalityOneRelease: Tombstone<'`isCardinalityOneRelease` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver`.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, check errors with `isHttpError` and `isTimeoutError` from `@sanity/client`, which miss native fetch network failures. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const isClientRequestError: Tombstone<'`isClientRequestError` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const isCookielessCompatibleLoginMethod: Tombstone<'`isCookielessCompatibleLoginMethod` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, type events as the beta `DocumentGroupEvent` from `sanity` and check `event.type === 'createDocumentVersion'`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const isCreateDocumentVersionEvent: Tombstone<'`isCreateDocumentVersionEvent` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `@sanity/types`. Import `{isCreateIfNotExistsMutation}` from `@sanity/types` instead of `sanity`.
 */
export declare const isCreateIfNotExistsMutation: Tombstone<'`isCreateIfNotExistsMutation` moved from `sanity` to `@sanity/types`.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, type events as the beta `DocumentGroupEvent` from `sanity` and check `event.type === 'createLiveDocument'`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const isCreateLiveDocumentEvent: Tombstone<'`isCreateLiveDocumentEvent` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `@sanity/types`. Import `{isCreateMutation}` from `@sanity/types` instead of `sanity`.
 */
export declare const isCreateMutation: Tombstone<'`isCreateMutation` moved from `sanity` to `@sanity/types`.'>
/**
 * @deprecated Moved to `@sanity/types`. Import `{isCreateOrReplaceMutation}` from `@sanity/types` instead of `sanity`.
 */
export declare const isCreateOrReplaceMutation: Tombstone<'`isCreateOrReplaceMutation` moved from `sanity` to `@sanity/types`.'>
/**
 * @deprecated Moved to `@sanity/types`. Import `{isCreateSquashedMutation}` from `@sanity/types` instead of `sanity`.
 */
export declare const isCreateSquashedMutation: Tombstone<'`isCreateSquashedMutation` moved from `sanity` to `@sanity/types`.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const isDefaultVariant: Tombstone<'`isDefaultVariant` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, type events as the beta `DocumentGroupEvent` from `sanity` and check `event.type === 'deleteDocumentGroup'`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const isDeleteDocumentGroupEvent: Tombstone<'`isDeleteDocumentGroupEvent` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, type events as the beta `DocumentGroupEvent` from `sanity` and check `event.type === 'deleteDocumentVersion'`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const isDeleteDocumentVersionEvent: Tombstone<'`isDeleteDocumentVersionEvent` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `@sanity/types`. Import `{isDeleteMutation}` from `@sanity/types` instead of `sanity`.
 */
export declare const isDeleteMutation: Tombstone<'`isDeleteMutation` moved from `sanity` to `@sanity/types`.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const isDocumentInSelectedVariant: Tombstone<'`isDocumentInSelectedVariant` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, check `err instanceof ClientError` with `ClientError` from `@sanity/client` and compare `err.response.body.error.type` with `'documentLimitExceededError'`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const isDocumentLimitError: Tombstone<'`isDocumentLimitError` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
// Code deleted in #16795: Studio no longer uses it internally.
/**
 * @deprecated Removed in v7. Use `isDraftId` from `sanity` on the document's `_id` instead.
 */
export declare const isDraft: Tombstone<"`isDraft` was removed from `sanity` in v7. Use `isDraftId` from `sanity` on the document's `_id` instead.">
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, call the beta `usePerspective` from `sanity` and check `selectedPerspective === 'drafts'`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const isDraftPerspective: Tombstone<'`isDraftPerspective` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, type events as the beta `DocumentGroupEvent` from `sanity` and check `event.type === 'editDocumentVersion'`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const isEditDocumentVersionEvent: Tombstone<'`isEditDocumentVersionEvent` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, use `isShallowEmptyObject` from `@sanity/util/content`, which ignores `_type`, `_key`, and undefined values. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const isEmptyObject: Tombstone<'`isEmptyObject` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const isFieldChange: Tombstone<'`isFieldChange` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, check `document._system?.delete === true` on the version document. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const isGoingToUnpublish: Tombstone<'`isGoingToUnpublish` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
// Code deleted in #16794: Studio no longer uses it internally.
/**
 * @deprecated Removed in v7. Use `change.type === 'group'` instead.
 */
export declare const isGroupChange: Tombstone<"`isGroupChange` was removed from `sanity` in v7. Use `change.type === 'group'` instead.">
/**
 * @deprecated Moved to `@sanity/types`. Import `{isIndexSegment}` from `@sanity/types` instead of `sanity`.
 */
export declare const isIndexSegment: Tombstone<'`isIndexSegment` moved from `sanity` to `@sanity/types`.'>
/**
 * @deprecated Moved to `@sanity/types`. Import `{isIndexTuple}` from `@sanity/types` instead of `sanity`.
 */
export declare const isIndexTuple: Tombstone<'`isIndexTuple` moved from `sanity` to `@sanity/types`.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, check `isHttpError` from `@sanity/client`, a 401 status, and the `SIO-401-AEX` or `SIO-401-ANF` error code in the response body. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const isInvalidSessionError: Tombstone<'`isInvalidSessionError` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `@sanity/types`. Import `{isKeySegment}` from `@sanity/types` instead of `sanity`.
 */
export declare const isKeySegment: Tombstone<'`isKeySegment` moved from `sanity` to `@sanity/types`.'>
/**
 * @deprecated Moved to `@sanity/types`. Import `{isKeyedObject}` from `@sanity/types` instead of `sanity`.
 */
export declare const isKeyedObject: Tombstone<'`isKeyedObject` moved from `sanity` to `@sanity/types`.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, check `isTimeoutError` from `@sanity/client` and `err.isNetworkError`, which miss native fetch network failures. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const isNetworkError: Tombstone<'`isNetworkError` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, call the beta `useDocumentStore` from `sanity` and check that `pair.editState` is ready with null `draft`, `published`, and `version`. Outside auto-updating Studios, `useDocument` from `@sanity/sdk-react` returns `null` for a new document. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const isNewDocument: Tombstone<'`isNewDocument` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const isNonNullable: Tombstone<'`isNonNullable` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, type events as the beta `DocumentGroupEvent` from `sanity` and check for `deleteDocumentVersion` or `deleteDocumentGroup`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const isNonSelectableTerminalEvent: Tombstone<'`isNonSelectableTerminalEvent` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `@sanity/types`. Import `{isPatchMutation}` from `@sanity/types` instead of `sanity`.
 */
export declare const isPatchMutation: Tombstone<'`isPatchMutation` moved from `sanity` to `@sanity/types`.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, fetch the release with `client.releases.get` through `useClient` from `sanity` and check it is active, scheduled, cardinality one, and has an intended publish date. Outside auto-updating Studios, `useActiveReleases` from `@sanity/sdk-react` also works. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const isPausedCardinalityOneRelease: Tombstone<'`isPausedCardinalityOneRelease` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
// Code deleted in #16795: Studio no longer uses it internally.
/**
 * @deprecated Removed in v7. Use `perspective === 'raw'` instead, or `perspective.includes('raw')` for a list of perspectives.
 */
export declare const isPerspectiveRaw: Tombstone<"`isPerspectiveRaw` was removed from `sanity` in v7. Use `perspective === 'raw'` instead, or `perspective.includes('raw')` for a list of perspectives.">
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const isPerspectiveWriteable: Tombstone<'`isPerspectiveWriteable` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, type events as the beta `DocumentGroupEvent` from `sanity` and check `event.type === 'publishDocumentVersion'`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const isPublishDocumentVersionEvent: Tombstone<'`isPublishDocumentVersionEvent` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, call the beta `usePerspective` from `sanity` and check `selectedPerspective === 'published'`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const isPublishedPerspective: Tombstone<'`isPublishedPerspective` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver`. This export is `@internal` and can change or disappear in any release.
 */
export declare const isRecord: Tombstone<'`isRecord` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver`.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, compare `doc._type` with `RELEASE_DOCUMENT_TYPE` from `sanity`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const isReleaseDocument: Tombstone<'`isReleaseDocument` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const isReleasePerspective: Tombstone<'`isReleasePerspective` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, fetch the release with `client.releases.get` through `useClient` from `sanity` and check for a scheduled release in the `scheduled` or `scheduling` state. Outside auto-updating Studios, `useActiveReleases` from `@sanity/sdk-react` also works. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const isReleaseScheduledOrScheduling: Tombstone<'`isReleaseScheduledOrScheduling` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
// Code deleted in #16794: Studio no longer uses it internally.
/**
 * @deprecated Removed in v7. Use `item.diff.action === 'removed'` instead.
 */
export declare const isRemovedItemDiff: Tombstone<"`isRemovedItemDiff` was removed from `sanity` in v7. Use `item.diff.action === 'removed'` instead.">
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, type events as the beta `DocumentGroupEvent` from `sanity` and check `event.type === 'scheduleDocumentVersion'`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const isScheduleDocumentVersionEvent: Tombstone<'`isScheduleDocumentVersionEvent` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `@sanity/types`. Import `{isSearchStrategy}` from `@sanity/types` instead of `sanity`.
 */
export declare const isSearchStrategy: Tombstone<'`isSearchStrategy` moved from `sanity` to `@sanity/types`.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const isString: Tombstone<'`isString` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, check the value against `systemBundles` from `sanity` and type it with `SystemBundle`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const isSystemBundle: Tombstone<'`isSystemBundle` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const isSystemBundleName: Tombstone<'`isSystemBundleName` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, check for a `selection` on `target.path` with the beta `CommentDocument` type from `sanity`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const isTextSelectionComment: Tombstone<'`isTextSelectionComment` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `@sanity/client`. Import `{isTimeoutError}` from `@sanity/client` instead of `sanity`.
 */
export declare const isTimeoutError: Tombstone<'`isTimeoutError` moved from `sanity` to `@sanity/client`.'>
/**
 * @deprecated Moved to `@sanity/types`. Import `{isTitledListValue}` from `@sanity/types` instead of `sanity`.
 */
export declare const isTitledListValue: Tombstone<'`isTitledListValue` moved from `sanity` to `@sanity/types`.'>
// Code deleted in #16795: Studio no longer uses it internally.
/**
 * @deprecated Removed in v7. Use `Boolean` instead, as in `.filter(Boolean)`, or write the one-line type guard yourself where you need the narrowing.
 */
export declare const isTruthy: Tombstone<'`isTruthy` was removed from `sanity` in v7. Use `Boolean` instead, as in `.filter(Boolean)`, or write the one-line type guard yourself where you need the narrowing.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, use `isHttpError` from `@sanity/client` and check `err.statusCode === 401`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const isUnauthorizedError: Tombstone<'`isUnauthorizedError` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
// Code deleted in #16794: Studio no longer uses it internally.
/**
 * @deprecated Removed in v7. Use `diff.action === 'unchanged'` instead.
 */
export declare const isUnchangedDiff: Tombstone<"`isUnchangedDiff` was removed from `sanity` in v7. Use `diff.action === 'unchanged'` instead.">
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, check `event.type === 'unpublishDocument'` to narrow the beta `DocumentGroupEvent` type to `UnpublishDocumentEvent` from `sanity`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const isUnpublishDocumentEvent: Tombstone<'`isUnpublishDocumentEvent` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, check `event.type === 'unscheduleDocumentVersion'` to narrow the beta `DocumentGroupEvent` type to `UnscheduleDocumentVersionEvent` from `sanity`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const isUnscheduleDocumentVersionEvent: Tombstone<'`isUnscheduleDocumentVersionEvent` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, check `event.type === 'updateLiveDocument'` to narrow the beta `DocumentGroupEvent` type to `UpdateLiveDocumentEvent` from `sanity`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const isUpdateLiveDocumentEvent: Tombstone<'`isUpdateLiveDocumentEvent` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const isValidAnnouncementAudience: Tombstone<'`isValidAnnouncementAudience` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, check each audience role with `useCurrentUser` and `userHasRole` from `sanity`. The `custom` audience rule is not included. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const isValidAnnouncementRole: Tombstone<'`isValidAnnouncementRole` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `@sanity/types`. Import `{isValidationError}` from `@sanity/types` instead of `sanity`.
 */
export declare const isValidationError: Tombstone<'`isValidationError` moved from `sanity` to `@sanity/types`.'>
/**
 * @deprecated Moved to `@sanity/types`. Import `{isValidationErrorMarker}` from `@sanity/types` instead of `sanity`.
 */
export declare const isValidationErrorMarker: Tombstone<'`isValidationErrorMarker` moved from `sanity` to `@sanity/types`.'>
/**
 * @deprecated Moved to `@sanity/types`. Import `{isValidationInfo}` from `@sanity/types` instead of `sanity`.
 */
export declare const isValidationInfo: Tombstone<'`isValidationInfo` moved from `sanity` to `@sanity/types`.'>
/**
 * @deprecated Moved to `@sanity/types`. Import `{isValidationInfoMarker}` from `@sanity/types` instead of `sanity`.
 */
export declare const isValidationInfoMarker: Tombstone<'`isValidationInfoMarker` moved from `sanity` to `@sanity/types`.'>
/**
 * @deprecated Moved to `@sanity/types`. Import `{isValidationWarning}` from `@sanity/types` instead of `sanity`.
 */
export declare const isValidationWarning: Tombstone<'`isValidationWarning` moved from `sanity` to `@sanity/types`.'>
/**
 * @deprecated Moved to `@sanity/types`. Import `{isValidationWarningMarker}` from `@sanity/types` instead of `sanity`.
 */
export declare const isValidationWarningMarker: Tombstone<'`isValidationWarningMarker` moved from `sanity` to `@sanity/types`.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, call `isVariantDefinitionId` from `@sanity/id-utils` on string values. It checks the ID prefix only. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const isVariantId: Tombstone<'`isVariantId` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, use `toString` from `@sanity/util/paths`. It does not escape invalid names or keywords for GROQ. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const joinPath: Tombstone<'`joinPath` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, call `listenQuery` on the beta `useDocumentStore` from `sanity`, which uses the workspace client. Outside auto-updating Studios, `useQuery` from `@sanity/sdk-react` also works. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const listenQuery: Tombstone<'`listenQuery` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const listenerGate: Tombstone<'`listenerGate` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, use `useWorkspace` from `sanity` inside Studio to get the workspace matched to the current URL. It cannot match an arbitrary pathname. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const matchWorkspace: Tombstone<'`matchWorkspace` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const measureFirstEmission: Tombstone<'`measureFirstEmission` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const measureFirstMatch: Tombstone<'`measureFirstMatch` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const mergeParseErrors: Tombstone<'`mergeParseErrors` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
// Code deleted in #16795: Studio no longer uses it internally.
/**
 * @deprecated Removed in v7. Use `{...document, _id: 'drafts.'}` instead.
 */
export declare const newDraftFrom: Tombstone<"`newDraftFrom` was removed from `sanity` in v7. Use `{...document, _id: 'drafts.'}` instead.">
// Code deleted in #16794: Studio no longer uses it internally.
/**
 * @deprecated Removed in v7. Use an empty function, `() => {}`, instead.
 */
export declare const noop: Tombstone<'`noop` was removed from `sanity` in v7. Use an empty function, `() => {}`, instead.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, parse the bracketed index with `fromString` from `@sanity/util/paths`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const normalizeIndexSegment: Tombstone<'`normalizeIndexSegment` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, parse the bracketed segment with `fromString` from `@sanity/util/paths`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const normalizeIndexTupleSegment: Tombstone<'`normalizeIndexTupleSegment` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, parse the segment with `fromString` from `@sanity/util/paths`. It does not throw on malformed keys. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const normalizeKeySegment: Tombstone<'`normalizeKeySegment` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, parse the segment with `fromString` from `@sanity/util/paths`. Bare digits stay strings unless bracketed. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const normalizePathSegment: Tombstone<'`normalizePathSegment` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const onRetry: Tombstone<'`onRetry` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver`. To migrate, subscribe to `pair.operationEvents` on the beta `useDocumentStore` from `sanity`. It covers one document, not the whole store. Outside auto-updating Studios, `useDocumentEvent` from `@sanity/sdk-react` covers actions applied through the SDK. This export is `@internal` and can change or disappear in any release.
 */
export declare const operationEvents: Tombstone<'`operationEvents` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver`.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const operatorDefinitions: Tombstone<'`operatorDefinitions` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const parseRetryAfter: Tombstone<'`parseRetryAfter` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const parseStudioDiagnostics: Tombstone<'`parseStudioDiagnostics` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, use the beta `useStudioErrorHandler` from `sanity` inside Studio. It does not work outside Studio. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const passthroughErrorHandler: Tombstone<'`passthroughErrorHandler` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, use `isEqual` from `@sanity/util/paths`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const pathsAreEqual: Tombstone<'`pathsAreEqual` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const pauseWhileDocumentHidden: Tombstone<'`pauseWhileDocumentHidden` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, wrap the patch in `PatchEvent` from `sanity` and call `prefixAll` on it. It returns form patches. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const prefixPath: Tombstone<'`prefixPath` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, call `resolveWorkspaces` from the beta `getStudioCliTooling` in `sanity/cli`. It resolves schema and plugins in full. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const prepareConfig: Tombstone<'`prepareConfig` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, subscribe to `observeForPreview` on the beta `useDocumentPreviewStore` from `sanity`. It returns an Observable. Outside auto-updating Studios, `useDocumentPreview` from `@sanity/sdk-react` also works for stored documents. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const prepareForPreview: Tombstone<'`prepareForPreview` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, use the beta `useTemplates` from `sanity` to get the workspace's prepared templates. It cannot prepare an arbitrary template list. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const prepareTemplates: Tombstone<'`prepareTemplates` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, call `useClient` from `sanity` and handle the `reconnect` events from `client.listen`. There is no welcome timeout or reconnect cap. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const reconnectListener: Tombstone<'`reconnectListener` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, read the draft, published, and version snapshots from `pair.editState` on the beta `useDocumentStore` from `sanity`. They include local unsaved edits. Outside auto-updating Studios, `useDocument` from `@sanity/sdk-react` returns one merged document. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const remoteSnapshots: Tombstone<'`remoteSnapshots` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, fetch with `perspective: 'drafts'` through `useClient` from `sanity` so the server drops the duplicates. It works on query results only. Outside auto-updating Studios, `useQuery` from `@sanity/sdk-react` also works. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const removeDupes: Tombstone<'`removeDupes` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const removeMissingReferences: Tombstone<'`removeMissingReferences` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, call the property with a `ConditionalPropertyCallbackContext` from `sanity` when it is a function. You build the context yourself. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const resolveConditionalProperty: Tombstone<'`resolveConditionalProperty` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/cli`. To migrate, call `resolveWorkspaces` from the beta `getStudioCliTooling` in `sanity/cli`. It returns a Promise, not an Observable. Import `{resolveConfig}` from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/cli` instead of `sanity`. This export is `@internal` and can change or disappear in any release.
 */
export declare const resolveConfig: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, read `components.diff` from the schema type and its parent types. The built-in default diff components are not public. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const resolveDiffComponent: Tombstone<'`resolveDiffComponent` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, resolve a whole document's initial value with `initialValue` on the beta `useDocumentStore` from `sanity`. Nested object types cannot be resolved on their own. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const resolveInitialObjectValue: Tombstone<'`resolveInitialObjectValue` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver`. To migrate, call `initialValue` on the beta `useDocumentStore` from `sanity`, with a context built from `useWorkspace`. The value is null when the document already exists. This export is `@internal` and can change or disappear in any release.
 */
export declare const resolveInitialValue: Tombstone<'`resolveInitialValue` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver`.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver`. To migrate, call `initialValue` on the beta `useDocumentStore` from `sanity` without a `templateName`. It resolves document types only. This export is `@internal` and can change or disappear in any release.
 */
export declare const resolveInitialValueForType: Tombstone<'`resolveInitialValueForType` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver`.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, use `useSchema` from `sanity` inside Studio, or read `schema` from `resolveWorkspaces` in the beta `getStudioCliTooling` from `sanity/cli`. Both return the compiled schema. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const resolveSchemaTypes: Tombstone<'`resolveSchemaTypes` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, set `maxRetries` and `retryDelay` on the client from `useClient` in `sanity`. Retries apply per request. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const retryTransientFetch: Tombstone<'`retryTransientFetch` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `@sanity/types`. Import `{searchStrategies}` from `@sanity/types` instead of `sanity`.
 */
export declare const searchStrategies: Tombstone<'`searchStrategies` moved from `sanity` to `@sanity/types`.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, read `version ?? published` from `pair.editState` on the beta `useDocumentStore` from `sanity`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const selectUpstreamVersion: Tombstone<'`selectUpstreamVersion` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const serializeError: Tombstone<'`serializeError` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const setAtPath: Tombstone<'`setAtPath` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const sliceString: Tombstone<'`sliceString` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, read the snapshots from `pair.editState` on the beta `useDocumentStore` from `sanity`. It is read-only. Outside auto-updating Studios, `useDocument` and `useEditDocument` from `@sanity/sdk-react` also work. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const snapshotPair: Tombstone<'`snapshotPair` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver`. To migrate outside auto-updating Studios, use `useAllReleases` from `@sanity/sdk-react` and reverse the list for the same order. This export is `@internal` and can change or disappear in any release.
 */
export declare const sortReleases: Tombstone<'`sortReleases` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver`.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const supportsTouch: Tombstone<'`supportsTouch` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, pass `set` and `unset` patches from `sanity` to `onChange` in a form input, and Studio converts them. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const toMutationPatches: Tombstone<'`toMutationPatches` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver`. This export is `@internal` and can change or disappear in any release.
 */
export declare const truncateString: Tombstone<'`truncateString` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver`.'>
// Code deleted in #16795: Studio no longer uses it internally.
/**
 * @deprecated Removed in v7. Delete the usage: it returned the inline error script of Studio's own HTML page, which Studio no longer uses.
 */
export declare const uncaughtErrorHandler: Tombstone<'`uncaughtErrorHandler` was removed from `sanity` in v7. Delete the usage.'>
// Code deleted in #16795: Studio no longer uses it internally.
/**
 * @deprecated Removed in v7. Use `useUnstableObserveDocument` from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`, which works differently: it takes the document ID as its only argument, not a `[documentId, apiConfig]` tuple. Import it only from code that is loaded lazily. See "Rewrite code that uses removed exports" at https://www.sanity.io/docs/help/v6-to-v7.
 */
export declare const unstable_useObserveDocument: Tombstone<'`unstable_useObserveDocument` was removed from `sanity` in v7. Use `useUnstableObserveDocument` from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`, which works differently. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, subscribe to `observeForPreview` on the beta `useDocumentPreviewStore` from `sanity` and pass the perspective yourself. Outside auto-updating Studios, `useDocumentPreview` from `@sanity/sdk-react` also works for stored documents. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const unstable_useValuePreview: Tombstone<'`unstable_useValuePreview` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const uploadSchema: Tombstone<'`uploadSchema` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const usEnglishLocale: Tombstone<'`usEnglishLocale` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver`. To migrate outside auto-updating Studios, use `useActiveReleases` from `@sanity/sdk-react`. It returns the release list only. This export is `@internal` and can change or disappear in any release.
 */
export declare const useActiveReleases: Tombstone<'`useActiveReleases` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver`.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver`. To migrate, use `useWorkspace` from `sanity` inside the workspace. It cannot switch workspaces. This export is `@internal` and can change or disappear in any release.
 */
export declare const useActiveWorkspace: Tombstone<'`useActiveWorkspace` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver`.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const useAgentVersionDisplay: Tombstone<'`useAgentVersionDisplay` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate outside auto-updating Studios, use `useAllReleases` from `@sanity/sdk-react`. It has no `map`, `loading`, or `error` fields. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const useAllReleases: Tombstone<'`useAllReleases` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const useAllVariants: Tombstone<'`useAllVariants` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const useAnnotationColor: Tombstone<'`useAnnotationColor` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate outside auto-updating Studios, use `useAllReleases` from `@sanity/sdk-react` with `state: ['archived', 'published']`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const useArchivedReleases: Tombstone<'`useArchivedReleases` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const useCanvasNavigate: Tombstone<'`useCanvasNavigate` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const useChangeIndicatorsReportedValues: Tombstone<'`useChangeIndicatorsReportedValues` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const useChangeIndicatorsReporter: Tombstone<'`useChangeIndicatorsReporter` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
// Code deleted in #16795: Studio no longer uses it internally.
/**
 * @deprecated Removed in v7. Use `useColorSchemeValue` from `sanity`, which works differently: it returns the scheme itself, not `{scheme, setScheme}`. To change the scheme, use `useColorSchemeSetValue` from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`, only from code that is loaded lazily, which returns `false` when the scheme is set from outside the Studio. See "Rewrite code that uses removed exports" at https://www.sanity.io/docs/help/v6-to-v7.
 */
export declare const useColorScheme: Tombstone<'`useColorScheme` was removed from `sanity` in v7. Use `useColorSchemeValue` from `sanity`, which works differently.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, track the scheme with the `onSchemeChange` prop of the beta `Studio` from `sanity` in an embedded Studio. Plugin code cannot read it. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const useColorSchemeInternalValue: Tombstone<'`useColorSchemeInternalValue` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const useColorSchemeOptions: Tombstone<'`useColorSchemeOptions` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, hold the scheme in your app and pass the `scheme` and `onSchemeChange` props to the beta `Studio` from `sanity` in an embedded Studio. Plugin code cannot set it. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const useColorSchemeSetValue: Tombstone<'`useColorSchemeSetValue` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const useComlinkStore: Tombstone<'`useComlinkStore` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, use the beta `client.collaboration.comments` methods through `useClient` from `sanity`, with your organization ID set. Studio's comments state is not included. Outside auto-updating Studios, the beta `useComments` from `@sanity/sdk-react/collaboration` also works. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const useComments: Tombstone<'`useComments` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const useCommentsEnabled: Tombstone<'`useCommentsEnabled` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const useCommentsEnabledV2: Tombstone<'`useCommentsEnabledV2` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const useCommentsMode: Tombstone<'`useCommentsMode` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const useCommentsModeV2: Tombstone<'`useCommentsModeV2` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const useCommentsSelectedPath: Tombstone<'`useCommentsSelectedPath` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const useCommentsTelemetry: Tombstone<'`useCommentsTelemetry` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, push and dismiss a toast with a fixed `id` using `useToast` from `@sanity/ui/toast`. The `delay` option is not included. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const useConditionalToast: Tombstone<'`useConditionalToast` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Removed in v7. Use `useConfigContextFromWorkspace` from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy` instead, only from code that is loaded lazily: pass it the workspace in place of the source, and it returns the same `ConfigContext`.
 */
export declare const useConfigContextFromSource: Tombstone<'`useConfigContextFromSource` was removed from `sanity` in v7. Use `useConfigContextFromWorkspace` from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy` instead, only from code that is loaded lazily.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, map the `welcome` and `reconnect` events from `client.listen` through `useClient` from `sanity`. It reports your own listener's connection. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const useConnectionState: Tombstone<'`useConnectionState` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, map the `welcome` and `reconnect` events from `client.listen` through `useClient` from `sanity`. It tracks a listener connection, not the presence connection. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const useConnectionStatusStore: Tombstone<'`useConnectionStatusStore` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const useCopyErrorDetails: Tombstone<'`useCopyErrorDetails` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const useCreatableVariantInitialValue: Tombstone<'`useCreatableVariantInitialValue` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/i18n`. Import `{useCurrentLocale}` from `sanity/i18n` instead of `sanity`.
 */
export declare const useCurrentLocale: Tombstone<'`useCurrentLocale` moved from `sanity` to `sanity/i18n`.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const useDidUpdate: Tombstone<'`useDidUpdate` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const useDiffAnnotationColor: Tombstone<'`useDiffAnnotationColor` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const useDivergenceNavigator: Tombstone<'`useDivergenceNavigator` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const useDocumentChange: Tombstone<'`useDocumentChange` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const useDocumentDivergences: Tombstone<'`useDocumentDivergences` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const useDocumentForm: Tombstone<'`useDocumentForm` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const useDocumentIdStack: Tombstone<'`useDocumentIdStack` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const useDocumentLimitsUpsellContext: Tombstone<'`useDocumentLimitsUpsellContext` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, run document actions with `client.action` through `useClient` from `sanity`. Availability checks are not included. Outside auto-updating Studios, `useApplyDocumentActions` from `@sanity/sdk-react` also works. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const useDocumentOperation: Tombstone<'`useDocumentOperation` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, subscribe to `pair.operationEvents` on the beta `useDocumentStore` from `sanity`. Outside auto-updating Studios, `useDocumentEvent` from `@sanity/sdk-react` covers actions applied through the SDK. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const useDocumentOperationEvent: Tombstone<'`useDocumentOperationEvent` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, check the draft and published documents with `useGrantsStore` from `sanity` and combine the results. Outside auto-updating Studios, `useDocumentPermissions` from `@sanity/sdk-react` also works. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const useDocumentPairPermissions: Tombstone<'`useDocumentPairPermissions` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, check the draft and published documents with `useGrantsStore` from `sanity` and combine the results. Outside auto-updating Studios, `useDocumentPermissions` from `@sanity/sdk-react` also works. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const useDocumentPairPermissionsFromHookFactory: Tombstone<'`useDocumentPairPermissionsFromHookFactory` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate outside auto-updating Studios, use the beta `usePresenceForDocument` from `@sanity/sdk-react`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const useDocumentPresence: Tombstone<'`useDocumentPresence` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, subscribe to `observeForPreview` on the beta `useDocumentPreviewStore` from `sanity`. Outside auto-updating Studios, `useDocumentPreview` from `@sanity/sdk-react` also works. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const useDocumentPreviewValues: Tombstone<'`useDocumentPreviewValues` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const useDocumentSyncState: Tombstone<'`useDocumentSyncState` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, subscribe to `resolveTypeForDocument` on the beta `useDocumentStore` from `sanity`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const useDocumentType: Tombstone<'`useDocumentType` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, subscribe to `checkDocumentPermission` on `useGrantsStore` from `sanity`. Outside auto-updating Studios, `useDocumentPermissions` from `@sanity/sdk-react` also works for stored documents. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const useDocumentValuePermissions: Tombstone<'`useDocumentValuePermissions` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, subscribe to `observePaths` on the beta `useDocumentPreviewStore` from `sanity`. Outside auto-updating Studios, `useDocumentProjection` from `@sanity/sdk-react` also works. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const useDocumentValues: Tombstone<'`useDocumentValues` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
// Code deleted in #16916: remove DocumentStatus, DocumentStatusIndicator and useDocumentVersionInfo from the sanity exports.
/**
 * @deprecated Removed in v7. Use `useDocumentVersions` from `sanity`, which works differently: it takes `{documentId}` and returns every version, release versions included, in one `versions` array, with `loading` in place of `isLoading`, so pick the draft and published versions out of it yourself. See "Rewrite code that uses removed exports" at https://www.sanity.io/docs/help/v6-to-v7.
 */
export declare const useDocumentVersionInfo: Tombstone<'`useDocumentVersionInfo` was removed from `sanity` in v7. Use `useDocumentVersions` from `sanity`, which works differently.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, read `metadata.title` from `client.releases.get` through `useClient` from `sanity`. Variant and agent titles are not included. Outside auto-updating Studios, `useActiveReleases` from `@sanity/sdk-react` also works. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const useDocumentVersionTitle: Tombstone<'`useDocumentVersionTitle` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, subscribe to `pair.editState` on the beta `useDocumentStore` from `sanity`. Outside auto-updating Studios, `useDocument` from `@sanity/sdk-react` also works. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const useEditState: Tombstone<'`useEditState` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, remove the call and use `{enabled: true, legacyEditing: false}`, the value it always returns. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const useEnhancedObjectDialog: Tombstone<'`useEnhancedObjectDialog` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const useEvents: Tombstone<'`useEvents` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const useEventsStore: Tombstone<'`useEventsStore` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, read `excludedPerspectives` from the beta `usePerspective` in `sanity` and update it with `useRouter` from `sanity/router`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const useExcludedPerspective: Tombstone<'`useExcludedPerspective` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const useFeatureEnabled: Tombstone<'`useFeatureEnabled` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
// Code deleted in #16795: Studio no longer uses it internally.
/**
 * @deprecated Removed in v7. Delete the usage: it sent Studio's own in-product feedback, and Studio no longer uses it.
 */
export declare const useFeedback: Tombstone<'`useFeedback` was removed from `sanity` in v7. Delete the usage.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, read `props.actions` in a custom field component and call `props.renderDefault` to keep the default menu. The `actions` prop is beta. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const useFieldActions: Tombstone<'`useFieldActions` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, read the current releases from the beta `useDocumentVersionTypeSortedList` from `sanity`. Archived releases and the in-creation entry are not included. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const useFilteredReleases: Tombstone<'`useFilteredReleases` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, use `onChange`, `onPathFocus`, and the other callbacks on your custom input's props. They act on paths relative to that input. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const useFormCallbacks: Tombstone<'`useFormCallbacks` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, read values with `useFormValue` from `sanity` inside a Studio form. The form state tree is not public. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const useFormState: Tombstone<'`useFormState` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, format the date with `useDateTimeFormat` from `sanity`. The relative wording is not included. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const useFormatRelativeLocalePublishDate: Tombstone<'`useFormatRelativeLocalePublishDate` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, translate each `i18n` entry with `useTranslation` from `sanity/i18n`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const useGetI18nText: Tombstone<'`useGetI18nText` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, call `onCopy` and `onPaste` from `useCopyPaste` in `sanity` in your own keydown listener. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const useGlobalCopyPasteElementHandler: Tombstone<'`useGlobalCopyPasteElementHandler` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate outside auto-updating Studios, use `usePresence` from `@sanity/sdk-react`. It counts sessions, not users. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const useGlobalPresence: Tombstone<'`useGlobalPresence` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const useHistoryStore: Tombstone<'`useHistoryStore` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const useHoveredField: Tombstone<'`useHoveredField` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, translate each `i18n` entry with `useTranslation` from `sanity/i18n`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const useI18nText: Tombstone<'`useI18nText` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
// Code deleted in #16795: Studio no longer uses it internally.
/**
 * @deprecated Removed in v7. Delete the usage: it sent Studio's own in-product feedback, and Studio no longer uses it.
 */
export declare const useInStudioFeedback: Tombstone<'`useInStudioFeedback` was removed from `sanity` in v7. Delete the usage.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, subscribe to `initialValue` on the beta `useDocumentStore` from `sanity`, with a context built from `useWorkspace`. You handle loading and error states yourself. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const useInitialValue: Tombstone<'`useInitialValue` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver`. To migrate, call `useWorkspace` from `sanity` and pick `projectId`, `dataset`, `schema`, `currentUser`, and `getClient`, typed as `InitialValueResolverContext`. This export is `@internal` and can change or disappear in any release.
 */
export declare const useInitialValueResolverContext: Tombstone<'`useInitialValueResolverContext` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver`.'>
// Code deleted in #16795: Studio no longer uses it internally.
/**
 * @deprecated Removed in v7. Use `usePerspective` from `sanity`, which works differently: it returns the perspective context, not a boolean, and the release is active when `selectedPerspective` is `'drafts'` or a release whose `state` is `'active'`.
 */
export declare const useIsReleaseActive: Tombstone<'`useIsReleaseActive` was removed from `sanity` in v7. Use `usePerspective` from `sanity`, which works differently.'>
// Code deleted in #16109: remove the deprecated legacy key-value store.
/**
 * @deprecated Removed in v7. There is no replacement: the legacy key-value store is gone, so store the values yourself. See "Rewrite code that uses removed exports" at https://www.sanity.io/docs/help/v6-to-v7.
 */
export declare const useKeyValueStore: Tombstone<'`useKeyValueStore` was removed from `sanity` in v7. There is no replacement.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const useLoadable: Tombstone<'`useLoadable` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, call `useCurrentLocale` from `sanity/i18n`. It returns the current locale but not the locale list or `changeLocale`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const useLocale: Tombstone<'`useLocale` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const useManageFavorite: Tombstone<'`useManageFavorite` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const useMiddlewareComponents: Tombstone<'`useMiddlewareComponents` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const useNavigateToCanvasDoc: Tombstone<'`useNavigateToCanvasDoc` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
// Code deleted in #16795: Studio no longer uses it internally.
/**
 * @deprecated Removed in v7. Use `ScrollContext` from `sanity/_singletons`, which works differently: read it with `useContext(ScrollContext)` and return `context?.subscribe(callback)` from a `useEffect`.
 */
export declare const useOnScroll: Tombstone<'`useOnScroll` was removed from `sanity` in v7. Use `ScrollContext` from `sanity/_singletons`, which works differently.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const useParseErrorForPath: Tombstone<'`useParseErrorForPath` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const useParseErrors: Tombstone<'`useParseErrors` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, call `useClient` from `sanity` and run `client.releases.unschedule` with the release name. The pausing state and error toast are lost. Outside auto-updating Studios, `useApplyReleaseActions` and the beta `unscheduleRelease` from `@sanity/sdk-react` also work. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const usePauseToEditScheduledDraft: Tombstone<'`usePauseToEditScheduledDraft` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, read `selectedPerspective` from the beta `usePerspective` from `sanity` and check that the release is active, scheduled, single-document, and has `intendedPublishAt`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const usePausedScheduledDraft: Tombstone<'`usePausedScheduledDraft` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, use `useBoundaryElement` from `@sanity/ui`. It returns the nearest `@sanity/ui` boundary, and Studio's per-surface boundary is lost. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const usePortalBoundary: Tombstone<'`usePortalBoundary` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
// Code deleted in #16795: Studio no longer uses it internally.
/**
 * @deprecated Removed in v7. Use `PreviewCardContext` from `sanity/_singletons` instead: read it with `useContext(PreviewCardContext)`, which returns the same `{selected}` value.
 */
export declare const usePreviewCard: Tombstone<'`usePreviewCard` was removed from `sanity` in v7. Use `PreviewCardContext` from `sanity/_singletons` instead.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, call `useClient` from `sanity` and fetch the project with `client.projects.getById`, which returns the client's project shape. Outside auto-updating Studios, `useProject` from `@sanity/sdk-react` also works. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const useProject: Tombstone<'`useProject` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
// Code deleted in #16795: Studio no longer uses it internally.
/**
 * @deprecated Removed in v7. Use `useProjectStore` from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`, which works differently: its `getDatasets()` returns an observable of the datasets instead of `{value}`, so subscribe to it, for example with `useObservable` from `react-rx`. Import it only from code that is loaded lazily.
 */
export declare const useProjectDatasets: Tombstone<'`useProjectDatasets` was removed from `sanity` in v7. Use `useProjectStore` from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`, which works differently. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate outside auto-updating Studios, use `useProject`, `useDatasets`, and `useOrganization` from `@sanity/sdk-react`. There is no raw grants list. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const useProjectStore: Tombstone<'`useProjectStore` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const useReconnectingToast: Tombstone<'`useReconnectingToast` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, take `ReferenceChildLink` and `handleEditReference` from the beta `usePaneRouter` from `sanity/structure`. This works only inside a structure document pane. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const useReferenceInputOptions: Tombstone<'`useReferenceInputOptions` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver`. To migrate, pass the locale ID from `useCurrentLocale` from `sanity/i18n` to `Intl.RelativeTimeFormat`. The auto-refresh and Studio's translated strings are lost. This export is `@internal` and can change or disappear in any release.
 */
export declare const useRelativeTime: Tombstone<'`useRelativeTime` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver`.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, map your releases to `release.name` and memoize the array. The `name` field's type is not covered by semver. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const useReleasesIds: Tombstone<'`useReleasesIds` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, call `useTools` from `sanity` and check for a tool named `releases`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const useReleasesToolAvailable: Tombstone<'`useReleasesToolAvailable` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const useRenderingContextStore: Tombstone<'`useRenderingContextStore` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const useReportParseError: Tombstone<'`useReportParseError` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, call the schema type's `initialValue` with your params and a context from `useWorkspace` from `sanity`. Nested field initial values are not resolved. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const useResolveInitialValueForType: Tombstone<'`useResolveInitialValueForType` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const useResourceCache: Tombstone<'`useResourceCache` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, run the request through `attempt` from the beta `useStudioErrorHandler` from `sanity` with `retryable: true`. Studio shows the countdown, and the seconds value is lost. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const useRetryCountdown: Tombstone<'`useRetryCountdown` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, read `changesOpen` from the beta `useFormBuilder` from `sanity`, or open the review panel with `setParams` on the beta `usePaneRouter` from `sanity/structure`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const useReviewChanges: Tombstone<'`useReviewChanges` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const useRovingFocus: Tombstone<'`useRovingFocus` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, call `useClient` from `sanity` and fetch the release's documents with `client.releases.fetchDocuments`. The fetch is one-shot, and you add preview and validation yourself. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const useScheduledDraftDocument: Tombstone<'`useScheduledDraftDocument` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver`. To migrate, read `scheduledDrafts.enabled` on the workspace returned by `useWorkspace` from `sanity`. This export is `@internal` and can change or disappear in any release.
 */
export declare const useScheduledDraftsEnabled: Tombstone<'`useScheduledDraftsEnabled` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver`.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const useSearchMachine: Tombstone<'`useSearchMachine` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, call `useClient` from `sanity`, request the dataset's indexing settings with `client.request`, and read `partialIndexSettings.maxFieldDepth`. Studio's default depth clamp is lost. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const useSearchMaxFieldDepth: Tombstone<'`useSearchMaxFieldDepth` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const useSearchState: Tombstone<'`useSearchState` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver`. To migrate, set the `perspective` sticky param with `useRouter` from `sanity/router`, and clear it when the ID matches the beta `useGetDefaultPerspective` from `sanity`. This export is `@internal` and can change or disappear in any release.
 */
export declare const useSetPerspective: Tombstone<'`useSetPerspective` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver`.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const useSetVariant: Tombstone<'`useSetVariant` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const useShallowUnique: Tombstone<'`useShallowUnique` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const useSingleDocRelease: Tombstone<'`useSingleDocRelease` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
// Code deleted in #17028: remove workspace sources.
/**
 * @deprecated Removed in v7. Use `useWorkspace` from `sanity` instead: each workspace is a single source now, with the same properties. A workspace's `unstable_sources` entries move onto the workspace itself, and a source that pointed at a different project or dataset becomes another workspace, with its own `name` and `basePath`.
 */
export declare const useSource: Tombstone<'`useSource` was removed from `sanity` in v7. Use `useWorkspace` from `sanity` instead.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, build your own tags from `useWorkspace` and `useCurrentUser` from `sanity`. The plugin list, session ID, and navigation tags are lost. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const useStudioFeedbackTags: Tombstone<'`useStudioFeedbackTags` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, prefix `window.location.origin` to the path from `resolveIntentLink` on `useRouter` from `sanity/router`. The Dashboard URL form is lost. Outside auto-updating Studios, `useNavigateToStudioDocument` from `@sanity/sdk-react/dashboard` also navigates to a document. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const useStudioUrl: Tombstone<'`useStudioUrl` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, subscribe to `pair.consistencyStatus` on the beta `useDocumentStore` from `sanity` and treat an inconsistent result as syncing. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const useSyncState: Tombstone<'`useSyncState` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, combine the beta `usePerspective` and `useDocumentVersions` from `sanity` with `getVersionId` from `@sanity/id-utils`. Variant targets are not resolved. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const useTargetDocumentState: Tombstone<'`useTargetDocumentState` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, read `selectedReleaseId` from the beta `usePerspective` from `sanity`. Variant scope IDs are lost. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const useTargetScopeId: Tombstone<'`useTargetScopeId` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, call `useClient` from `sanity`, request `/intake/telemetry-status` with `client.request`, and treat `granted` as consent. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const useTelemetryConsent: Tombstone<'`useTelemetryConsent` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver`. To migrate, call `checkDocumentPermission` with `create` on `useGrantsStore` from `sanity` for each template value you resolve. Outside auto-updating Studios, `useDocumentPermissions` and the beta `createDocument` from `@sanity/sdk-react` also work. This export is `@internal` and can change or disappear in any release.
 */
export declare const useTemplatePermissions: Tombstone<'`useTemplatePermissions` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver`.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, call `checkDocumentPermission` on `useGrantsStore` from `sanity` for each template and combine the results with `combineLatest` from `rxjs`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const useTemplatePermissionsFromHookFactory: Tombstone<'`useTemplatePermissionsFromHookFactory` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const useThrottledCallback: Tombstone<'`useThrottledCallback` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
// Code deleted in #16795: Studio no longer uses it internally.
/**
 * @deprecated Removed in v7. Use `useRelativeTime` from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver`, which works differently: its `agoSuffix` option is called `useTemporalPhrase`.
 */
export declare const useTimeAgo: Tombstone<'`useTimeAgo` was removed from `sanity` in v7. Use `useRelativeTime` from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver`, which works differently.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver`. To migrate outside auto-updating Studios, use the beta `useUserPreference` and `useUpdateUserPreference` from `@sanity/sdk-react` with a `studio.timezone.*` key. This export is `@internal` and can change or disappear in any release.
 */
export declare const useTimeZone: Tombstone<'`useTimeZone` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver`.'>
// Code deleted in #13545: remove legacy timeline path and beta.eventsAPI.documents option.
/**
 * @deprecated Removed in v7. Use `useEventsStore` from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`, which works differently: it returns the document history as `events`, with `loading` and `loadMoreEvents`, so read those instead of selecting from a timeline store. Import it only from code that is loaded lazily, and type it with `EventsStore` from `sanity`. See "Rewrite code that uses removed exports" at https://www.sanity.io/docs/help/v6-to-v7.
 */
export declare const useTimelineSelector: Tombstone<'`useTimelineSelector` was removed from `sanity` in v7. Use `useEventsStore` from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`, which works differently. Import from that entry only in lazily loaded code.'>
// Code deleted in #13545: remove legacy timeline path and beta.eventsAPI.documents option.
/**
 * @deprecated Removed in v7. Use `useEventsStore` from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`, which works differently: it takes the same `documentId`, `documentType`, `rev` and `since`, and returns the document history as `events`, with `loading` and `loadMoreEvents`, instead of a timeline store. Import it only from code that is loaded lazily, and type it with `EventsStore` from `sanity`. See "Rewrite code that uses removed exports" at https://www.sanity.io/docs/help/v6-to-v7.
 */
export declare const useTimelineStore: Tombstone<'`useTimelineStore` was removed from `sanity` in v7. Use `useEventsStore` from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`, which works differently. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const useTrackerStore: Tombstone<'`useTrackerStore` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const useTrackerStoreReporter: Tombstone<'`useTrackerStoreReporter` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/i18n`. Import `{useTranslation}` from `sanity/i18n` instead of `sanity`.
 */
export declare const useTranslation: Tombstone<'`useTranslation` moved from `sanity` to `sanity/i18n`.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const useUnique: Tombstone<'`useUnique` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, subscribe to `observeDocument` on the beta `useDocumentPreviewStore` from `sanity`. Outside auto-updating Studios, `useDocument` from `@sanity/sdk-react` also works. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const useUnstableObserveDocument: Tombstone<'`useUnstableObserveDocument` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, call `useClient` from `sanity` and fetch the user with `client.users.getById`, which returns the client's user shape. Outside auto-updating Studios, `useUser` from `@sanity/sdk-react` also works. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const useUser: Tombstone<'`useUser` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, render the beta `UserAvatar` from `sanity`, which shows the user's color but does not return the color values. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const useUserColor: Tombstone<'`useUserColor` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver`. This export is `@internal` and can change or disappear in any release.
 */
export declare const useUserColorManager: Tombstone<'`useUserColorManager` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver`.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, call `useClient` from `sanity` and fetch users with `client.users.getById`, without batching or caching. Outside auto-updating Studios, `useUsers` from `@sanity/sdk-react` also works. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const useUserStore: Tombstone<'`useUserStore` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, subscribe to `pair.validation` on the beta `useDocumentStore` from `sanity`. For a one-off check, use the beta `validateDocument` from `sanity`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const useValidationStatus: Tombstone<'`useValidationStatus` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, subscribe to `observeForPreview` on the beta `useDocumentPreviewStore` from `sanity` and read `snapshot`. Outside auto-updating Studios, `useDocumentPreview` from `@sanity/sdk-react` also works. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const useValuePreview: Tombstone<'`useValuePreview` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, call `useClient` from `sanity` and run a `sanity.action.document.variant.create` action with `client.action`, using `getVariantId` from `@sanity/id-utils` for the variant ID. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const useVariantDocumentOperations: Tombstone<'`useVariantDocumentOperations` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, call `useClient` from `sanity` and use `client.createVersion`, `client.discardVersion`, and `client.unpublishVersion`. You navigate to the new perspective yourself. Outside auto-updating Studios, `useApplyDocumentActions` from `@sanity/sdk-react` covers create and discard. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const useVersionOperations: Tombstone<'`useVersionOperations` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, get the release name with `getVersionNameFromId` from `@sanity/id-utils` and fetch it with `client.releases.get` through `useClient` from `sanity`. Outside auto-updating Studios, `useAllReleases` from `@sanity/sdk-react` also works. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const useVersionRelease: Tombstone<'`useVersionRelease` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const useVirtualizerScrollInstance: Tombstone<'`useVirtualizerScrollInstance` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const useVisibleWorkspaces: Tombstone<'`useVisibleWorkspaces` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, call `useWorkspace` from `sanity`, which returns only the active, already loaded workspace. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const useWorkspaceLoader: Tombstone<'`useWorkspaceLoader` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver`. To migrate, call `useWorkspace` from `sanity` for the active workspace, or export your workspace config array and import it where you need the list. This export is `@internal` and can change or disappear in any release.
 */
export declare const useWorkspaces: Tombstone<'`useWorkspaces` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver`.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, read `zIndex` from `useLayer` from `@sanity/ui`. Studio's named offsets are lost. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const useZIndex: Tombstone<'`useZIndex` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, remove the call. `renderStudio` from `sanity` validates base paths when the Studio boots, and there is no standalone check. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const validateBasePaths: Tombstone<'`validateBasePaths` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, remove the call. `renderStudio` from `sanity` validates workspace names when the Studio boots, and there is no standalone check. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const validateNames: Tombstone<'`validateNames` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, set the ID on a structure builder and call `serialize`, which throws on an invalid ID. There are no reason codes. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const validateStructureNodeId: Tombstone<'`validateStructureNodeId` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. To migrate, remove the call. `renderStudio` from `sanity` validates workspaces when the Studio boots, and there is no standalone check. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const validateWorkspaces: Tombstone<'`validateWorkspaces` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver`. To migrate, subscribe to `pair.validation` on the beta `useDocumentStore` from `sanity`, or use the beta `validateDocument` from `sanity` for a one-off check. This export is `@internal` and can change or disappear in any release.
 */
export declare const validation: Tombstone<'`validation` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver`.'>
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const visitDiff: Tombstone<'`visitDiff` moved from `sanity` to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import from that entry only in lazily loaded code.'>
// </tombstones>
