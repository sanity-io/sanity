import 'ui5/styles.css'
import '@sanity/ui/styles.css'
// oxlint-disable-next-line import/no-unassigned-import -- side effect: keeps the module augmentations declared by this module on the public type surface
import '../core/form/types/definitionExtensions'

export {useCanvasCompanionDoc} from '../core/canvas/actions/useCanvasCompanionDoc'
export {type HotkeysProps, Hotkeys} from '../core/components/Hotkeys'
// oxlint-disable-next-line no-deprecated -- deprecated API stays available until it is removed
export {DocumentStatus} from '../core/components/documentStatus/DocumentStatus'
// oxlint-disable-next-line no-deprecated -- deprecated API stays available until it is removed
export {DocumentStatusIndicator} from '../core/components/documentStatusIndicator/DocumentStatusIndicator'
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
export {AvatarSkeleton} from '../core/components/userAvatar/UserAvatar'
export {
  type AuthConfig,
  type AuthProvider,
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
export {
  type ActiveToolLayoutProps,
  type LayoutProps,
  type LogoProps,
  type NavbarProps,
  type ProviderProps,
  type StudioComponents,
  type StudioComponentsPluginOptions,
  type ToolMenuProps,
} from '../core/config/studio/types'
export {
  type ActionComponent,
  type AppsOptions,
  type AssetSourceResolver,
  type AsyncComposableOption,
  type BaseActionDescription,
  type ComposableOption,
  type Config,
  type ConfigContext,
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
  type NewDocumentCreationContext,
  type NewDocumentOptionsContext,
  type NewDocumentOptionsResolver,
  type PartialContext,
  type Plugin,
  type PluginOptions,
  type ReleaseActionsResolver,
  type ReleaseMetadataConfig,
  type ResolveProductionUrlContext,
  type SanityFormConfig,
  type SchemaPluginOptions,
  type SingletonDefinition,
  type SingletonsResolver,
  type SingleWorkspace,
  type Source,
  type SourceClientOptions,
  type SourceOptions,
  type TemplateResolver,
  type Tool,
  type UnresolvedSingletonDefinition,
  type Workspace,
  type WorkspaceHiddenContext,
  type WorkspaceHiddenProperty,
  type WorkspaceOptions,
  type WorkspaceSummary,
} from '../core/config/types'
export {type SendFeedbackOptions} from '../core/feedback/hooks/useInStudioFeedback'
export {
  type BaseFeedbackTags,
  type DynamicFeedbackTags,
  type FeedbackPayload,
  type TagValue,
} from '../core/feedback/types'
export {
  type Annotation,
  type AnnotationDetails,
  type Diff,
  type DiffProps,
  type ObjectDiff,
} from '../core/field/types'
export {pathToString, stringToPath} from '../core/field/paths/helpers'

export {useFormValue} from '../core/form/contexts/FormValue'
export {useGetFormValue} from '../core/form/contexts/GetFormValue'
export {type FormBuilderContextValue} from '../core/form/FormBuilderContext'
// Code-split facades. Same names and props; the implementation loads on first render so the
// form runtime and the Portable Text editor are not in the login screen's import graph.

export {type DateInputProps} from '../core/form/inputs/DateInputs/DateInput'
export {type DateTimeInputProps} from '../core/form/inputs/DateInputs/DateTimeInput'
export {type EmailInputProps} from '../core/form/inputs/EmailInput'
export {type AssetAccessPolicy} from '../core/form/inputs/files/types'
export {type SlugInputProps} from '../core/form/inputs/Slug/SlugInput'
export {type TagsArrayInputProps} from '../core/form/inputs/TagsArrayInput'
export {type TelephoneInputProps} from '../core/form/inputs/TelephoneInput'
export {type TextInputProps} from '../core/form/inputs/TextInput'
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
  type Uploader,
  type UploaderResolver,
  type UploadOptions,
  type UploadProgressEvent,
} from '../core/form/studio/uploads/types'
export {
  type ArrayInputFunctionsProps,
  // oxlint-disable-next-line no-deprecated -- will fix in follow up PR
  type FormBuilderCustomMarkersComponent,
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
  type FieldProps,
  type NumberFieldProps,
  type ObjectFieldProps,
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
export {useListFormat, type UseListFormatOptions} from '../core/hooks/useListFormat'
export {useNumberFormat, type UseNumberFormatOptions} from '../core/hooks/useNumberFormat'
export {useProjectId} from '../core/hooks/useProjectId'
export {type DocumentField, useReferringDocuments} from '../core/hooks/useReferringDocuments'
export {useSchema} from '../core/hooks/useSchema'
export {useTools} from '../core/hooks/useTools'
export {useWorkspaceSchemaId} from '../core/hooks/useWorkspaceSchemaId'
// oxlint-disable-next-line no-deprecated -- deprecated API stays available until it is removed
export {useDocumentVersionInfo} from '../core/releases/store/useDocumentVersionInfo'
export {useGrantsStore} from '../core/store/datastores'
export {useSetImmediateValidation} from '../core/hooks/useSetImmediateValidation'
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
export {
  type PerspectiveContextValue,
  type PerspectiveStack,
  type ReleaseId,
  // oxlint-disable-next-line no-deprecated -- will fix in follow up PR
  type SelectedPerspective,
  type TargetPerspective,
} from '../core/perspective/types'
export {useGetDefaultPerspective} from '../core/perspective/useGetDefaultPerspective'
export {usePerspective} from '../core/perspective/usePerspective'
export {type FormNodePresence} from '../core/presence/types'
export {
  type DocumentPreviewStore,
  type ObserveForPreviewFn,
} from '../core/preview/documentPreviewStore'
export {
  type ApiConfig,
  type DocumentAvailability,
  type DocumentStackAvailability,
  type DraftsModelDocument,
  type DraftsModelDocumentAvailability,
  type FieldName,
  type Id,
  type ObservePathsFn,
  type PreparedSnapshot,
  type Previewable,
  type PreviewableType,
  type PreviewPath,
} from '../core/preview/types'
export {useDocumentVersionTypeSortedList} from '../core/releases/hooks/useDocumentVersionTypeSortedList'
export {useOnlyHasVersions} from '../core/releases/hooks/useOnlyHasVersions'
export {RELEASE_DOCUMENT_TYPE} from '../core/releases/store/constants'
export {getDocumentIsInPerspective} from '../core/releases/util/util'
export {
  type AuthProbeResult,
  type AuthState,
  type AuthStore,
  type LoginComponentProps,
} from '../core/store/auth/types'
export {type BufferedDocumentEvent} from '../core/store/document/buffered-doc/createBufferedDocument'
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
export {type MapDocument} from '../core/store/document/document-pair/operations/types'
export {type DocumentStore, type QueryParams} from '../core/store/document/document-store'
export {type InitialValueOptions} from '../core/store/document/initialValue/initialValue'
export {
  type InitialValueErrorMsg,
  type InitialValueLoadingMsg,
  type InitialValueMsg,
  type InitialValueSuccessMsg,
} from '../core/store/document/initialValue/types'
export {type ListenQueryOptions, type ListenQueryParams} from '../core/store/document/listenQuery'
export {
  type DocumentPairPermissionsListener,
  type MutationEvent,
} from '../core/store/document/types'
export {
  type BaseEvent,
  type CreateDocumentVersionEvent,
  type CreateLiveDocumentEvent,
  type DeleteDocumentGroupEvent,
  type DeleteDocumentVersionEvent,
  type DocumentGroupEvent,
  type EditDocumentVersionEvent,
  type EventsStoreRevision,
  type HistoryClearedEvent,
  type PublishDocumentVersionEvent,
  type ScheduleDocumentVersionEvent,
  type UnpublishDocumentEvent,
  type UnscheduleDocumentVersionEvent,
  type UpdateLiveDocumentEvent,
} from '../core/store/events/types'
export {
  type DocumentValuePermission,
  type GrantsStore,
  type PermissionCheckResult,
} from '../core/store/grants/types'
export {type DocumentRevision, type HistoryStore} from '../core/store/history/createHistoryStore'
export {type PresenceStore} from '../core/store/presence/presence-store'
export {type DocumentPresence} from '../core/store/presence/types'
export {
  type ProjectData,
  type ProjectDatasetData,
  type ProjectGrants,
  type ProjectOrganizationData,
  type ProjectStore,
} from '../core/store/project/types'
export {useCurrentUser} from '../core/store/user/hooks'
export {type UserStore} from '../core/store/user/userStore'
export {type AddonDatasetContextValue} from '../core/studio/addonDataset/types'
export {useColorSchemeValue} from '../core/studio/colorScheme'
export {
  defineSearchFilter,
  defineSearchFilterOperators,
  type SearchFilterDefinition,
} from '../core/studio/components/navbar/search/definitions/filters'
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
export {type ToolLinkProps} from '../core/studio/components/navbar/tools/ToolLink'
export {
  type BaseOptions,
  type CopyOptions,
  type CopyPasteContextType,
  type DocumentMeta,
  type PasteOptions,
  type SanityClipboardItem,
} from '../core/studio/copyPaste/types'
export {type StudioManifest} from '../core/studio/manifest/types'
// oxlint-disable-next-line no-deprecated -- will fix in follow up PR
export {renderStudio} from '../core/studio/renderStudio'
export {
  type RequestErrorReportOptions,
  type StudioErrorHandler,
} from '../core/studio/requestErrors/types'
export {type StudioProps} from '../core/studio/Studio'
export {StudioLayout} from '../core/studio/StudioLayout'
export {type StudioProviderProps} from '../core/studio/StudioProvider'
export {useStudioErrorHandler} from '../core/studio/requestErrors/useStudioErrorHandler'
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
// oxlint-disable-next-line no-deprecated -- will fix in follow up PR
export {type StudioTheme, type StudioThemeColorSchemeKey} from '../core/theme/types'
export {
  type CollatedHit,
  type DraftId,
  type PublishedId,
  type SystemBundle,
  documentIdEquals,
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
  type DefaultPreviewProps,
  DefaultPreview,
} from '../core/components/previews/general/DefaultPreview'
export {
  type DetailPreviewProps,
  DetailPreview,
} from '../core/components/previews/general/DetailPreview'
export {
  type MediaPreviewProps,
  MediaPreview,
} from '../core/components/previews/general/MediaPreview'
export {type BlockImagePreviewProps} from '../core/components/previews/portableText/BlockImagePreview'
export {type InlinePreviewProps} from '../core/components/previews/portableText/InlinePreview'
export {LinearProgress} from '../core/components/progress/LinearProgress'
export {StatusButton, type StatusButtonProps} from '../core/components/StatusButton'
export {UserAvatar, type UserAvatarProps} from '../core/components/userAvatar/UserAvatar'
export {ArrayOfObjectsFunctions} from '../core/form/inputs/arrays/ArrayOfObjectsInput/ArrayOfObjectsFunctions'
export {ArrayOfPrimitivesFunctions} from '../core/form/inputs/arrays/ArrayOfPrimitivesInput/ArrayOfPrimitivesFunctions'
export {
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
export {useFormBuilder} from '../core/form/useFormBuilder'
export {useTemplates} from '../core/hooks/useTemplates'
export {useDocumentVersions} from '../core/releases/hooks/useDocumentVersions'
export {createSchema} from '../core/schema/createSchema'
export {useDocumentPreviewStore, useDocumentStore, usePresenceStore} from '../core/store/datastores'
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
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const ActiveWorkspaceMatcher: never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type ActiveWorkspaceMatcherContextValue = never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type ActiveWorkspaceMatcherProps = never
/**
 * @deprecated Removed in v7.
 */
export declare const AddonDatasetProvider: never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type AgentVersionDisplay = never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type ArrayDiff = never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type ArrayItemMetadata = never
/**
 * @deprecated Removed in v7.
 */
export declare const ArrayOfObjectOptionsInput: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const ArrayOfObjectsInputMember: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const ArrayOfObjectsInputMembers: never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type ArrayOfObjectsInputMembersProps = never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type ArrayOfObjectsMemberProps = never
/**
 * @deprecated Removed in v7.
 */
export declare const ArrayOfOptionsInput: never
/**
 * @deprecated Removed in v7.
 */
export declare const ArrayOfPrimitiveOptionsInput: never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type AsyncConfigPropertyReducer = never
/**
 * @deprecated Removed in v7 with `createAuthStore`. Pass the same options on the workspace `auth` config key.
 */
export type AuthStoreOptions = never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const AutoCollapseMenu: never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type AvailabilityReason = never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type AvailabilityResponse = never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const BetaBadge: never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type BetaBadgeProps = never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type BetaFeatures = never
/**
 * @deprecated Removed in v7.
 */
export declare const BlockImagePreview: never
/**
 * @deprecated Removed in v7.
 */
export declare const BlockPreview: never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type BooleanDiff = never
/**
 * @deprecated Removed in v7.
 */
export declare const BooleanInput: never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type BufferedDocumentWrapper = never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const COMMENTS_INSPECTOR_NAME: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const CONNECTING: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const CONTENT_RELEASES_TIME_ZONE_SCOPE: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const CapabilityGate: never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type CardinalityOneRelease = never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const ChangeBreadcrumb: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const ChangeConnectorRoot: never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type ChangeConnectorRootProps = never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const ChangeFieldWrapper: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const ChangeIndicator: never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type ChangeIndicatorProps = never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type ChangeIndicatorTrackerContextValue = never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const ChangeIndicatorsTracker: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const ChangeList: never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type ChangeListProps = never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type ChangeNode = never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const ChangeResolver: never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type ChangeResolverProps = never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type ChangeTitlePath = never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const ChangeTitleSegment: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const ChangesError: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const Chip: never
/**
 * @deprecated Removed in v7.
 */
export type Chunk = never
/**
 * @deprecated Removed in v7.
 */
export type ChunkType = never
/**
 * @deprecated Removed in v7.
 */
export declare const CircularProgress: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const CollapseMenu: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const CollapseMenuButton: never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type CollapseMenuButtonProps = never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type CollapseMenuProps = never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const ColorSchemeCustomProvider: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const ColorSchemeLocalStorageProvider: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver`. This export is `@internal` and can change or disappear in any release.
 */
export declare const ColorSchemeProvider: never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type ColorSchemeProviderProps = never
/**
 * @deprecated Removed in v7 with the legacy document history timeline. Document history always uses the events API: `useEventsStore` and `EventsStore` from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy` (`@internal`, can change or disappear in any release), only from code that is loaded lazily, so the studio's initial load is not slowed down.
 */
export type CombinedDocument = never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const CommandList: never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type CommandListElementType = never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type CommandListGetItemDisabledCallback = never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type CommandListGetItemKeyCallback = never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type CommandListGetItemSelectedCallback = never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type CommandListHandle = never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type CommandListItemContext = never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type CommandListProps = never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type CommandListRenderItemCallback = never
/**
 * @deprecated Removed in v7.
 */
export type CommentBaseCreatePayload = never
/**
 * @deprecated Removed in v7.
 */
export type CommentBaseCreatePayloadLegacy = never
/**
 * @deprecated Removed in v7.
 */
export type CommentContext = never
/**
 * @deprecated Removed in v7.
 */
export type CommentContextLegacy = never
/**
 * @deprecated Removed in v7.
 */
export type CommentCreatePayload = never
/**
 * @deprecated Removed in v7.
 */
export type CommentCreatePayloadLegacy = never
/**
 * @deprecated Removed in v7.
 */
export declare const CommentDeleteDialog: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const CommentDisabledIcon: never
/**
 * @deprecated Removed in v7.
 */
export type CommentDocument = never
/**
 * @deprecated Removed in v7.
 */
export type CommentDocumentLegacy = never
/**
 * @deprecated Removed in v7.
 */
export type CommentFieldCreatePayload = never
/**
 * @deprecated Removed in v7.
 */
export type CommentFieldCreatePayloadLegacy = never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const CommentInlineHighlightSpan: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const CommentInput: never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type CommentInputHandle = never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type CommentInputProps = never
/**
 * @deprecated Removed in v7.
 */
export type CommentIntentGetter = never
/**
 * @deprecated Removed in v7.
 */
export type CommentListBreadcrumbs = never
/**
 * @deprecated Removed in v7.
 */
export type CommentListBreadcrumbsLegacy = never
/**
 * @deprecated Removed in v7.
 */
export type CommentMessage = never
/**
 * @deprecated Removed in v7.
 */
export type CommentMessageLegacy = never
/**
 * @deprecated Removed in v7.
 */
export type CommentOperations = never
/**
 * @deprecated Removed in v7.
 */
export type CommentOperationsLegacy = never
/**
 * @deprecated Removed in v7.
 */
export type CommentPath = never
/**
 * @deprecated Removed in v7.
 */
export type CommentPathLegacy = never
/**
 * @deprecated Removed in v7.
 */
export type CommentPostPayload = never
/**
 * @deprecated Removed in v7.
 */
export type CommentPostPayloadLegacy = never
/**
 * @deprecated Removed in v7.
 */
export type CommentReactionItem = never
/**
 * @deprecated Removed in v7.
 */
export type CommentReactionItemLegacy = never
/**
 * @deprecated Removed in v7.
 */
export type CommentReactionOption = never
/**
 * @deprecated Removed in v7.
 */
export type CommentReactionOptionLegacy = never
/**
 * @deprecated Removed in v7.
 */
export type CommentReactionShortNames = never
/**
 * @deprecated Removed in v7.
 */
export type CommentReactionShortNamesLegacy = never
/**
 * @deprecated Removed in v7.
 */
export type CommentStatus = never
/**
 * @deprecated Removed in v7.
 */
export type CommentStatusLegacy = never
/**
 * @deprecated Removed in v7.
 */
export type CommentTaskCreatePayload = never
/**
 * @deprecated Removed in v7.
 */
export type CommentTaskCreatePayloadLegacy = never
/**
 * @deprecated Removed in v7.
 */
export type CommentTextSelection = never
/**
 * @deprecated Removed in v7.
 */
export type CommentTextSelectionLegacy = never
/**
 * @deprecated Removed in v7.
 */
export type CommentThreadItem = never
/**
 * @deprecated Removed in v7.
 */
export type CommentThreadItemLegacy = never
/**
 * @deprecated Removed in v7.
 */
export type CommentUpdateOperationOptions = never
/**
 * @deprecated Removed in v7.
 */
export type CommentUpdateOperationOptionsLegacy = never
/**
 * @deprecated Removed in v7.
 */
export type CommentUpdatePayload = never
/**
 * @deprecated Removed in v7.
 */
export type CommentUpdatePayloadLegacy = never
/**
 * @deprecated Removed in v7.
 */
export declare const CommentsAuthoringPathProvider: never
/**
 * @deprecated Removed in v7. Studio sets up comments for every document and task itself, and this is internal to Studio now. To turn comments off for a document type, use the `document.comments.enabled` config option. `comments: {legacy: true}` still selects the legacy comments inside the studio.
 */
export declare const CommentsEnabledProvider: never
/**
 * @deprecated Removed in v7, together with `CommentsEnabledProvider`: Comments API is the default, and Studio sets up comments for every document and task itself, so both are internal to Studio now. To turn comments off for a document type, use the `document.comments.enabled` config option. `comments: {legacy: true}` still selects the legacy comments inside the studio.
 */
export declare const CommentsEnabledProviderV2: never
/**
 * @deprecated Removed in v7.
 */
export declare const CommentsIntentProvider: never
/**
 * @deprecated Removed in v7.
 */
export type CommentsIntentProviderProps = never
/**
 * @deprecated Removed in v7.
 */
export declare const CommentsList: never
/**
 * @deprecated Removed in v7.
 */
export type CommentsListBreadcrumbItem = never
/**
 * @deprecated Removed in v7.
 */
export type CommentsListBreadcrumbItemLegacy = never
/**
 * @deprecated Removed in v7. Studio sets up comments for every document and task itself, and this is internal to Studio now. `comments: {legacy: true}` still selects the legacy comments inside the studio.
 */
export declare const CommentsProvider: never
/**
 * @deprecated Removed in v7, together with `CommentsProvider`: Comments API is the default, and Studio sets up comments for every document and task itself, so both are internal to Studio now. `comments: {legacy: true}` still selects the legacy comments inside the studio.
 */
export declare const CommentsProviderV2: never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type CommentsSelectedPath = never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const CommentsSelectedPathProvider: never
/**
 * @deprecated Removed in v7.
 */
export type CommentsTextSelectionItem = never
/**
 * @deprecated Removed in v7.
 */
export type CommentsTextSelectionItemLegacy = never
/**
 * @deprecated Removed in v7.
 */
export type CommentsType = never
/**
 * @deprecated Removed in v7.
 */
export type CommentsTypeLegacy = never
/**
 * @deprecated Removed in v7.
 */
export type CommentsUIMode = never
/**
 * @deprecated Removed in v7.
 */
export type CommentsUIModeLegacy = never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type CommitError = never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type CommitFunction = never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type CommitRequest = never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type CommonProps = never
/**
 * @deprecated Removed in v7.
 */
export declare const CompactPreview: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const ConcreteRuleClass: never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type ConfigErrorClassification = never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const ConfigErrorGate: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const ConfigPropertyError: never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type ConfigPropertyErrorOptions = never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type ConfigPropertyReducer = never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const ConfigResolutionError: never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type ConfigResolutionErrorOptions = never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver`. This export is `@internal` and can change or disappear in any release.
 */
export type ConnectedStatus = never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver`. This export is `@internal` and can change or disappear in any release.
 */
export type ConnectingStatus = never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type ConnectionState = never
/**
 * @deprecated Removed in v7: `sanity/presentation` now owns the name `ConnectionStatus` for an unrelated type. The Studio's connection status was the union of `ConnectingStatus`, `ErrorStatus`, `ConnectedStatus` and `RetryingStatus` from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver` (`@internal`, can change or disappear in any release).
 */
export type ConnectionStatus = never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type ConnectionStatusStore = never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type ConnectionStatusStoreOptions = never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type ConnectorContextValue = never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver`. This export is `@internal` and can change or disappear in any release.
 */
export declare const ContextMenuButton: never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type CookielessCompatibleLoginMethod = never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type CorsCheckResult = never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver`. This export is `@internal` and can change or disappear in any release.
 */
export declare const CorsOriginErrorScreen: never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type CorsProbeOutcome = never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type CreatableTargetDocument = never
/**
 * @deprecated Removed in v7 with `createAuthStore`. Pass the same options on the workspace `auth` config key.
 */
export type CreateAuthStoreOptions = never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const CreateReferenceButton: never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type CreateReferenceOption = never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type CreateWorkspaceFromConfigOptions = never
/**
 * @deprecated Removed in v7.
 */
export declare const CrossDatasetReferenceInput: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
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
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const DEFAULT_MAX_RECURSION_DEPTH: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver`. This export is `@internal` and can change or disappear in any release.
 */
export declare const DEFAULT_STUDIO_CLIENT_OPTIONS: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const DEFAULT_VARIANT_TYPE_KEY: never
/**
 * @deprecated Moved to `@sanity/client/csm`. Import `{DRAFTS_FOLDER}` from `@sanity/client/csm` instead of `sanity`.
 */
export declare const DRAFTS_FOLDER: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const DashboardLink: never
/**
 * @deprecated Removed in v7.
 */
export declare const DateInput: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const Delay: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const DiagnosticsReport: never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type DiagnosticsReportProps = never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const DiffCard: never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type DiffCardProps = never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type DiffComponent = never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type DiffComponentOptions = never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type DiffComponentResolver = never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const DiffErrorBoundary: never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type DiffErrorBoundaryProps = never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type DiffErrorBoundaryState = never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const DiffFromTo: never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type DiffFromToProps = never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const DiffInspectWrapper: never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type DiffInspectWrapperProps = never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const DiffString: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const DiffStringSegment: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const DiffTooltip: never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type DiffTooltipProps = never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type DiffTooltipWithAnnotationsProps = never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type DiffVisitor = never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const DivergencesProvider: never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type DocumentChangeContextInstance = never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const DocumentGroupInventory: never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type DocumentGroupInventoryComponents = never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const DocumentGroupInventoryFeedbackAction: never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type DocumentGroupInventoryFeedbackActionProps = never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type DocumentGroupInventoryHandle = never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type DocumentGroupInventoryPerspectiveList = never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type DocumentGroupInventoryProps = never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type DocumentGroupInventoryReferencePreviewLinkProps = never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type DocumentIdStack = never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type DocumentPairLoadedEvent = never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type DocumentPairPermissionsOptions = never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type DocumentPairTarget = never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type DocumentPermission = never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const DocumentPreviewPresence: never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type DocumentPreviewPresenceProps = never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type DocumentPreviewStoreOptions = never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type DocumentRebaseTelemetryEvent = never
/**
 * @deprecated Removed in v7 with the legacy document history timeline. Document history always uses the events API: `useEventsStore` and `EventsStore` from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy` (`@internal`, can change or disappear in any release), only from code that is loaded lazily, so the studio's initial load is not slowed down.
 */
export type DocumentRemoteMutationVersionEvent = never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type DocumentStoreExtraOptions = never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type DocumentStoreOptions = never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type DocumentSyncState = never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type DocumentTypeResolveState = never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type DocumentValuePermissionsOptions = never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type DocumentVersionEventType = never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const DocumentVersionIcons: never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type DocumentVersionSnapshots = never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const DocumentVersionsStatus: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const DocumentVersionsStatusIndicator: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const EMPTY_ARRAY: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const EMPTY_OBJECT: never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type EditReferenceLinkComponentProps = never
/**
 * @deprecated Moved to `sanity/structure`. Import `{EditReferenceOptions}` from `sanity/structure` instead of `sanity`.
 */
export type EditReferenceOptions = never
/**
 * @deprecated Removed in v7: legacy scheduled publishing is no longer part of Studio. It is the `@sanity/scheduled-publishing` plugin now. This export was `@internal` and has no replacement in `sanity`.
 */
export declare const EditScheduleForm: never
/**
 * @deprecated Removed in v7.
 */
export declare const EmailInput: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const ErrorActions: never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type ErrorActionsProps = never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const ErrorMessage: never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type ErrorMessageProps = never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type ErrorState = never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver`. This export is `@internal` and can change or disappear in any release.
 */
export type ErrorStatus = never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type ErrorWithId = never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type EvaluationParams = never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const Event: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const EventsProvider: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export type EventsStore = never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type ExpandFieldSetOperation = never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type ExpandOperation = never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type ExpandPathOperation = never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type FIXME = never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const FallbackDiff: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const FeedbackContext: never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type FeedbackContextValue = never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const FeedbackDialog: never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type FeedbackDialogProps = never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const FieldActionMenu: never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type FieldActionMenuProps = never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type FieldActionsProps = never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const FieldActionsProvider: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const FieldActionsResolver: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const FieldChange: never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type FieldChangeNode = never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type FieldCommentsProps = never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type FieldOperationsAPI = never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const FieldPresence: never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type FieldPresenceData = never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const FieldPresenceInner: never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type FieldPresenceInnerProps = never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type FieldPresenceProps = never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const FieldPresenceWithOverlay: never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type FieldPreviewComponent = never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type FieldStatusProps = never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type FieldValueError = never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const Filters: never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type FormBuilderComponentResolverContext = never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type FormBuilderFilterFieldFn = never
/**
 * @deprecated Removed in v7.
 */
export type FormBuilderInputComponentMap = never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const FormCallbacksProvider: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const FormCell: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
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
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type FormFieldHeaderTextProps = never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type FormFieldProps = never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const FormFieldSet: never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type FormFieldSetProps = never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const FormFieldStatus: never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type FormFieldValidation = never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type FormFieldValidationError = never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type FormFieldValidationInfo = never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const FormFieldValidationStatus: never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type FormFieldValidationStatusProps = never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type FormFieldValidationWarning = never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const FormInput: never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type FormInputAbsolutePathArg = never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type FormInputRelativePathArg = never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const FormProvider: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const FormRow: never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type FormState = never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type FormValueContextValue = never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const FormValueProvider: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const FromTo: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const FromToArrow: never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type FromToArrowDirection = never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type FromToIndex = never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type FromToProps = never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type GenerateStudioManifestOptions = never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const GetFormValueProvider: never
/**
 * @deprecated Removed in v7. This was internal document-action plumbing with no public replacement.
 */
export declare const GetHookCollectionState: never
/**
 * @deprecated Removed in v7. This was internal document-action plumbing with no public replacement.
 */
export type GetHookCollectionStateProps = never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type GlobalCopyPasteElementHandler = never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type GlobalPresence = never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type Grant = never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type GrantsStoreOptions = never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const GroupChange: never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type GroupChangeNode = never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type HandleCallbackResult = never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type HexColor = never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type HiddenField = never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type HistoryStoreOptions = never
/**
 * @deprecated Removed in v7. `DocumentBadgeComponent` from `sanity` keeps the same call signature without extending this type.
 */
export type HookCollectionActionHook = never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const HoveredFieldProvider: never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type I18nNode = never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type IdPair = never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const ImperativeToast: never
/**
 * @deprecated Moved to `sanity/i18n`. Import `{ImplicitLocaleResourceBundle}` from `sanity/i18n` instead of `sanity`.
 */
export type ImplicitLocaleResourceBundle = never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type InitialSnapshotEvent = never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type InitialValueState = never
/**
 * @deprecated Moved to `sanity/i18n`. Import `{InlineCode}` from `sanity/i18n` instead of `sanity`.
 */
export declare const InlineCode: never
/**
 * @deprecated Removed in v7.
 */
export declare const InlinePreview: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver`. This export is `@internal` and can change or disappear in any release.
 */
export declare const InsufficientPermissionsMessage: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver`. This export is `@internal` and can change or disappear in any release.
 */
export type InsufficientPermissionsMessageProps = never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export type InterpolationProp = never
/**
 * @deprecated Removed in v7.
 */
export type InvalidationChannelEvent = never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type IsEqualFunction = never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const IsLastPaneProvider: never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type ItemDiff = never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type KeyValueStore = never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type KeyValueStoreValue = never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const LATEST: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const LISTENER_PAUSE_GRACE_PERIOD: never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type LatencyReportEvent = never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type LegacyCallbackResult = never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const LegacyLayerProvider: never
/**
 * @deprecated Removed in v7. Build custom studio themes with `buildTheme` from `@sanity/themer` (or `buildTheme` from `@sanity/ui/theme`) and pass the result to the workspace `theme` config key.
 */
export type LegacyThemeProps = never
/**
 * @deprecated Removed in v7. Build custom studio themes with `buildTheme` from `@sanity/themer` (or `buildTheme` from `@sanity/ui/theme`) and pass the result to the workspace `theme` config key.
 */
export type LegacyThemeTints = never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type ListenerEvent = never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type ListenerGate = never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const LiveManifestRegisterProvider: never
/**
 * @deprecated Removed in v7.
 */
export type Loadable = never
/**
 * @deprecated Removed in v7.
 */
export type LoadableLegacy = never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type LoadableState = never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type LoadedState = never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver`. This export is `@internal` and can change or disappear in any release.
 */
export declare const LoadingBlock: never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type LoadingState = never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type LoadingTuple = never
/**
 * @deprecated Moved to `sanity/i18n`. Import `{Locale}` from `sanity/i18n` instead of `sanity`.
 */
export type Locale = never
/**
 * @deprecated Moved to `sanity/i18n`. Import `{LocaleConfigContext}` from `sanity/i18n` instead of `sanity`.
 */
export type LocaleConfigContext = never
/**
 * @deprecated Moved to `sanity/i18n`. Import `{LocaleDefinition}` from `sanity/i18n` instead of `sanity`.
 */
export type LocaleDefinition = never
/**
 * @deprecated Moved to `sanity/i18n`. Import `{LocaleNestedResource}` from `sanity/i18n` instead of `sanity`.
 */
export type LocaleNestedResource = never
/**
 * @deprecated Moved to `sanity/i18n`. Import `{LocalePluginOptions}` from `sanity/i18n` instead of `sanity`.
 */
export type LocalePluginOptions = never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const LocaleProvider: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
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
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type Location = never
/**
 * @deprecated Moved to `@sanity/types`. Import `{MEDIA_LIBRARY_ASSET_ASPECT_TYPE_NAME}` from `@sanity/types` instead of `sanity`.
 */
export declare const MEDIA_LIBRARY_ASSET_ASPECT_TYPE_NAME: never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type ManifestWorkspaceInput = never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type MatchWorkspaceOptions = never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type MatchWorkspaceResult = never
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
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const MetaInfo: never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type MetaInfoProps = never
/**
 * @deprecated Removed in v7.
 */
export type MissingConfigFile = never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type MockAuthStoreOptions = never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type MutationPatch = never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type MutationPerformanceEvent = never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export type NavbarAction = never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type NavbarContextValue = never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const NoChanges: never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type NullDiff = never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type NumberDiff = never
/**
 * @deprecated Removed in v7.
 */
export declare const NumberInput: never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type OAuthCallbackResult = never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const ObjectInputMember: never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type ObjectInputMemberProps = never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const ObjectInputMembers: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const ObjectMembers: never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type ObjectMembersProps = never
/**
 * @deprecated Removed in v7.
 */
export type ObserveDocumentAvailabilityFn = never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type ObserveDocumentTypeFromIdFn = never
/**
 * @deprecated Removed in v7. `sanity/migrate` exports an unrelated `Operation` for migrations.
 */
export type Operation = never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type OperationArgs = never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type OperationImpl = never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type OperationsAPI = never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const PUBLISHED: never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type ParseError = never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const ParseErrorsProvider: never
/**
 * @deprecated Removed in v7 with the legacy document history timeline. Document history always uses the events API: `useEventsStore` and `EventsStore` from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy` (`@internal`, can change or disappear in any release), only from code that is loaded lazily, so the studio's initial load is not slowed down.
 */
export type ParsedTimeRef = never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type PartialExcept = never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type PartialIndexFieldPaths = never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type PartialIndexSettings = never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type PauseWhileDocumentHiddenOptions = never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type PendingMutationsEvent = never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type PerspectiveNotWriteableReason = never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver`. This export is `@internal` and can change or disappear in any release.
 */
export declare const PerspectiveProvider: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const PopoverDialog: never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type PortableTextMemberItem = never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const PortalBoundaryProvider: never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type Position = never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type PreparedConfig = never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export type PresenceLocation = never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const PresenceOverlay: never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type PresenceOverlayProps = never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const PresenceScope: never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type PresenceScopeProps = never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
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
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type PreviewCardContextValue = never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const PreviewLoader: never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type PrimitiveFieldProps = never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const RELEASES_INTENT: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver`. This export is `@internal` and can change or disappear in any release.
 */
export declare const RELEASES_STUDIO_CLIENT_OPTIONS: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const RESOLVE_INITIAL_VALUE_TIMEOUT_MS: never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type ReactHook = never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type ReconnectListenerOptions = never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type Rect = never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const ReferenceAutocomplete: never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type ReferenceDiff = never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type ReferenceInputOptions = never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const ReferenceInputOptionsProvider: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const ReferenceInputPreviewCard: never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type RegionWithIntersectionDetails = never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const RelativeTime: never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type RelativeTimeOptions = never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type RelativeTimeProps = never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const ReleaseAvatar: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver`. This export is `@internal` and can change or disappear in any release.
 */
export declare const ReleaseAvatarIcon: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const ReleaseTitle: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const ReleasesNav: never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type ReleasesNavMenuItemPropsGetter = never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type Reported = never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type ReportedRegionWithRect = never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type ReporterHook = never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type RequestErrorChannel = never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type RequestErrorClaim = never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type RequestErrorClassification = never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const RequestErrorDialog: never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type RequestFailureDiagnostics = never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const Resizable: never
/**
 * @deprecated Removed in v7.
 */
export type ResolvedUploader = never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type ResourceCache = never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const ResourceCacheProvider: never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type ResourceCacheProviderProps = never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver`. This export is `@internal` and can change or disappear in any release.
 */
export type RetryingStatus = never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const RevertChangesButton: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const RevertChangesConfirmDialog: never
/**
 * @deprecated Removed in v7.
 */
export type RovingFocusNavigationType = never
/**
 * @deprecated Removed in v7.
 */
export type RovingFocusProps = never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const SANITY_PATCH_TYPE: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const SanityDefaultPreview: never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type SanityDefaultPreviewProps = never
/**
 * @deprecated Removed in v7: legacy scheduled publishing is no longer part of Studio. It is the `@sanity/scheduled-publishing` plugin now. Install it and import `{ScheduleAction}` from `@sanity/scheduled-publishing`.
 */
export declare const ScheduleAction: never
/**
 * @deprecated Removed in v7: legacy scheduled publishing is no longer part of Studio. It is the `@sanity/scheduled-publishing` plugin now. Install it and import `{ScheduledBadge}` from `@sanity/scheduled-publishing`.
 */
export declare const ScheduledBadge: never
/**
 * @deprecated Removed in v7: legacy scheduled publishing is no longer part of Studio. It is the `@sanity/scheduled-publishing` plugin now. Install it and pass the options to `scheduledPublishing()` from `@sanity/scheduled-publishing` instead of the `scheduledPublishing` workspace option.
 */
export type ScheduledPublishingPluginOptions = never
/**
 * @deprecated Removed in v7: legacy scheduled publishing is no longer part of Studio. It is the `@sanity/scheduled-publishing` plugin now. This export was `@internal` and has no replacement in `sanity`.
 */
export declare const SchedulesContext: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/cli`. Import `{SchemaError}` from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/cli` instead of `sanity`. This export is `@internal` and can change or disappear in any release.
 */
export declare const SchemaError: never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type SchemaErrorContext = never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const ScrollContainer: never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type ScrollContainerProps = never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type ScrollContextValue = never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type ScrollEventHandler = never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const SearchButton: never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type SearchContextValue = never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const SearchDialog: never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type SearchFactoryOptions = never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const SearchHeader: never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type SearchMachineContext = never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type SearchMachineEmitted = never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type SearchMachineEvent = never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type SearchMachineInput = never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type SearchMachineState = never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type SearchOptions = never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type SearchPartialIndexSettings = never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const SearchPopover: never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type SearchPopoverProps = never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const SearchProvider: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const SearchResultItemPreview: never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type SearchSort = never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type SearchTerms = never
/**
 * @deprecated Removed in v7.
 */
export declare const SelectInput: never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type Selection = never
/**
 * @deprecated Removed in v7 with the legacy document history timeline. Document history always uses the events API: `useEventsStore` and `EventsStore` from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy` (`@internal`, can change or disappear in any release), only from code that is loaded lazily, so the studio's initial load is not slowed down.
 */
export type SelectionState = never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type Sentiment = never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type Serializeable = never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type Session = never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type SetActiveGroupOperation = never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type SetVariant = never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const SingleDocReleaseProvider: never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type Size = never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const SourceProvider: never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type SourceProviderProps = never
/**
 * @deprecated Moved to `sanity/i18n`. Import `{StaticLocaleResourceBundle}` from `sanity/i18n` instead of `sanity`.
 */
export type StaticLocaleResourceBundle = never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type Status = never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type StoreRequestErrorHandler = never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type StringDiff = never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type StringDiffSegment = never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type StringSegmentChanged = never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type StringSegmentUnchanged = never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type StructureNodeIdValidationResult = never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const StudioAnnouncementsCard: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const StudioAnnouncementsDialog: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export type StudioDiagnostics = never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const StudioDiagnosticsBridge: never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type StudioDiagnosticsBridgeApi = never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const StudioFeedbackDialog: never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type StudioFeedbackDialogProps = never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const StudioFeedbackProvider: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const StudioLayoutComponent: never
/**
 * @deprecated Removed in v7.
 */
export declare const StudioToolMenu: never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type StudioWorkspaceManifest = never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type SyncState = never
/**
 * @deprecated Moved to `sanity/i18n`. Import `{TFunction}` from `sanity/i18n` instead of `sanity`.
 */
export type TFunction = never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const TIMELINE_ITEM_I18N_KEY_MAPPING: never
/**
 * @deprecated Removed in v7.
 */
export declare const TagsArrayInput: never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type TargetDocumentState = never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type TargetScopeIdOptions = never
/**
 * @deprecated Removed in v7.
 */
export declare const TelephoneInput: never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type TemplateOption = never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type TemplatePermissionsOptions = never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type TemplatePermissionsResult = never
/**
 * @deprecated Removed in v7.
 */
export declare const TemplatePreview: never
/**
 * @deprecated Removed in v7.
 */
export declare const TextInput: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver`. This export is `@internal` and can change or disappear in any release.
 */
export declare const TextWithTone: never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type TextWithToneProps = never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type TimeAgoOpts = never
/**
 * @deprecated Removed in v7 with the legacy document history timeline. Document history always uses the events API: `useEventsStore` and `EventsStore` from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy` (`@internal`, can change or disappear in any release), only from code that is loaded lazily, so the studio's initial load is not slowed down.
 */
export declare const Timeline: never
/**
 * @deprecated Removed in v7 with the legacy document history timeline. Document history always uses the events API: `useEventsStore` and `EventsStore` from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy` (`@internal`, can change or disappear in any release), only from code that is loaded lazily, so the studio's initial load is not slowed down.
 */
export declare const TimelineController: never
/**
 * @deprecated Removed in v7 with the legacy document history timeline. Document history always uses the events API: `useEventsStore` and `EventsStore` from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy` (`@internal`, can change or disappear in any release), only from code that is loaded lazily, so the studio's initial load is not slowed down.
 */
export type TimelineControllerOptions = never
/**
 * @deprecated Removed in v7 with the legacy document history timeline. Document history always uses the events API: `useEventsStore` and `EventsStore` from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy` (`@internal`, can change or disappear in any release), only from code that is loaded lazily, so the studio's initial load is not slowed down.
 */
export type TimelineOptions = never
/**
 * @deprecated Removed in v7 with the legacy document history timeline. Document history always uses the events API: `useEventsStore` and `EventsStore` from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy` (`@internal`, can change or disappear in any release), only from code that is loaded lazily, so the studio's initial load is not slowed down.
 */
export type TimelineState = never
/**
 * @deprecated Removed in v7 with the legacy document history timeline. Document history always uses the events API: `useEventsStore` and `EventsStore` from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy` (`@internal`, can change or disappear in any release), only from code that is loaded lazily, so the studio's initial load is not slowed down.
 */
export type TimelineStore = never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type ToastParams = never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const TooltipOfDisabled: never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type TrackedArea = never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type TrackedChange = never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type TrackerContextGetSnapshot = never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type TrackerContextStore = never
/**
 * @deprecated Removed in v7 with the legacy document history timeline. Document history always uses the events API: `useEventsStore` and `EventsStore` from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy` (`@internal`, can change or disappear in any release), only from code that is loaded lazily, so the studio's initial load is not slowed down. `sanity/migrate` exports an unrelated `Transaction` for migrations.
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
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type TypeChangeDiff = never
/**
 * @deprecated Removed in v7.
 */
export declare const UniversalArrayInput: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const UpdateReadOnlyPlugin: never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type UploaderDef = never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const UpsellDescriptionSerializer: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const UpsellDialogDismissed: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const UpsellDialogLearnMoreCtaClicked: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const UpsellDialogUpgradeCtaClicked: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const UpsellDialogViewed: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver`. This export is `@internal` and can change or disappear in any release.
 */
export type UpsellDialogViewedInfo = never
/**
 * @deprecated Removed in v7.
 */
export declare const UrlInput: never
/**
 * @deprecated Removed in v7.
 */
export type UrlInputProps = never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type UseFeedbackReturn = never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type UseFormStateOptions = never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type UseInStudioFeedbackReturn = never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type UseManageFavoriteProps = never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type UseSearchMachineOptions = never
/**
 * @deprecated Moved to `sanity/i18n`. Import `{UseTranslationOptions}` from `sanity/i18n` instead of `sanity`.
 */
export type UseTranslationOptions = never
/**
 * @deprecated Moved to `sanity/i18n`. Import `{UseTranslationResponse}` from `sanity/i18n` instead of `sanity`.
 */
export type UseTranslationResponse = never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type UserColor = never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type UserColorHue = never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type UserColorManager = never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type UserColorManagerOptions = never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const UserColorManagerProvider: never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type UserColorManagerProviderProps = never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type UserId = never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type UserSessionPair = never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type UserStoreOptions = never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver`. This export is `@internal` and can change or disappear in any release.
 */
export declare const VARIANTS_STUDIO_CLIENT_OPTIONS: never
/**
 * @deprecated Moved to `@sanity/client/csm`. Import `{VERSION_FOLDER}` from `@sanity/client/csm` instead of `sanity`.
 */
export declare const VERSION_FOLDER: never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type ValidateWorkspaceOptions = never
/**
 * @deprecated Removed in v7.
 */
export type ValidationLocaleResourceKeys = never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const ValueError: never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type VariantConditionMap = never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type VariantConditionValue = never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type VariantConditions = never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type VariantConditionsContext = never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type VariantTypeConfig = never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type VariantTypeContext = never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type VariantTypesConfig = never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const VersionChip: never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type VersionInfoDocumentStub = never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const VersionInlineBadge: never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type VirtualizerScrollInstance = never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const VirtualizerScrollInstanceProvider: never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type VisibleWorkspacesContextValue = never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const VisibleWorkspacesProvider: never
/**
 * @deprecated Removed in v7. Use `useReferringDocuments` from `sanity` instead (pass `[]` as the second argument to keep the old full-document shape).
 */
export declare const WithReferringDocuments: never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type WorkspaceLike = never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const WorkspaceLoader: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const WorkspaceProvider: never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type WorkspaceProviderProps = never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type WorkspacesContextValue = never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const WorkspacesProvider: never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type WorkspacesProviderProps = never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type ZIndexContextValue = never
/**
 * @deprecated Removed in v7. This type was `@internal` and is no longer exported.
 */
export type ZIndexContextValueKey = never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const ZIndexProvider: never
/**
 * @deprecated Removed in v7. Pass the same options on the workspace `auth` config key directly instead of wrapping them in `createAuthStore()`.
 */
export declare const _createAuthStore: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const _isCustomDocumentTypeDefinition: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const _isSanityDocumentTypeDefinition: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const _isType: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const asLoadable: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const buildCommentRangeDecorations: never
/**
 * @deprecated Removed in v7. Build custom studio themes with `buildTheme` from `@sanity/themer` (or `buildTheme` from `@sanity/ui/theme`) and pass the result to the workspace `theme` config key.
 */
export declare const buildLegacyTheme: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const buildRangeDecorationSelectionsFromComments: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const buildTextSelectionFromFragment: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const catchWithCount: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver`. This export is `@internal` and can change or disappear in any release.
 */
export declare const checkoutPair: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const classifyConfigError: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const classifyRequestError: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver`. This export is `@internal` and can change or disappear in any release.
 */
export declare const collate: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const compileFieldPath: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const connectionState: never
/**
 * @deprecated Removed in v7. Pass the same options on the workspace `auth` config key directly instead of wrapping them in `createAuthStore()`.
 */
export declare const createAuthStore: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const createBufferedDocument: never
/**
 * @deprecated Removed in v7. Use `defineConfig` instead: `export default defineConfig({…})`.
 */
export declare const createConfig: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const createConnectionStatusStore: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/cli`. Import `{createDefaultIcon}` from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/cli` instead of `sanity`. This export is `@internal` and can change or disappear in any release.
 */
export declare const createDefaultIcon: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const createDocumentPreviewStore: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const createDocumentStore: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const createDraftFrom: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const createGrantsStore: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const createHistoryStore: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver`. This export is `@internal` and can change or disappear in any release.
 */
export declare const createHookFromObservableFactory: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const createKeyValueStore: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const createMockAuthStore: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const createObservableBufferedDocument: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const createPatchChannel: never
/**
 * @deprecated Removed in v7. Use `definePlugin` instead: `export const myPlugin = definePlugin((options) => ({…}))`.
 */
export declare const createPlugin: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const createPresenceStore: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const createProjectStore: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const createPublishedFrom: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const createRequestErrorChannel: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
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
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const createSourceFromConfig: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const createUserColorManager: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const createUserStore: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const createWorkspaceFromConfig: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const decodePath: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver`. This export is `@internal` and can change or disappear in any release.
 */
export declare const defaultLocale: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const defaultRenderAnnotation: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const defaultRenderBlock: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const defaultRenderField: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const defaultRenderInlineBlock: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const defaultRenderInput: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const defaultRenderItem: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const defaultRenderPreview: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const defaultTemplateForType: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const defaultTemplatesForSchema: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const defaultTheme: never
/**
 * @deprecated Moved to `sanity/i18n`. Import `{defineLocale}` from `sanity/i18n` instead of `sanity`.
 */
export declare const defineLocale: never
/**
 * @deprecated Moved to `sanity/i18n`. Import `{defineLocaleResourceBundle}` from `sanity/i18n` instead of `sanity`.
 */
export declare const defineLocaleResourceBundle: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver`. This export is `@internal` and can change or disappear in any release.
 */
export declare const defineLocalesResources: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const defineSearchMachine: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const deriveDocumentSyncState: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const documentFieldActionsReducer: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const editState: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const emitOperation: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const emptyValuesByType: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const encodePath: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const encodeVariantLinkParam: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const escapeField: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const evaluateWorkspaceHidden: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const fieldNeedsEscape: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const filterVariantsForSearch: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const findIndex: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const flattenConfig: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const formatRelativeLocale: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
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
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const getAnnotationAtPath: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const getAnnotationColor: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const getApiErrorCode: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const getCalendarLabels: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const getConfigContextFromSource: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const getCreatableVariantTarget: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver`. This export is `@internal` and can change or disappear in any release.
 */
export declare const getDefaultVariant: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const getDiffAtPath: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const getDocumentIdForCanvasLink: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const getDocumentPairPermissions: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const getDocumentValuePermissions: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const getDocumentVersionType: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const getDocumentVersionVariantId: never
/**
 * @deprecated Moved to `@sanity/client/csm`. Import `{getDraftId}` from `@sanity/client/csm` instead of `sanity`.
 */
export declare const getDraftId: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const getErrorMessage: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const getExpandOperations: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver`. This export is `@internal` and can change or disappear in any release.
 */
export declare const getIdPair: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const getInitialValueStream: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const getItemKey: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const getItemKeySegment: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const getNamelessWorkspaceIdentifier: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const getPairListener: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const getPairTarget: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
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
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const getProjectGrants: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const getProviderTitle: never
/**
 * @deprecated Moved to `@sanity/client/csm`. Import `{getPublishedId}` from `@sanity/client/csm` instead of `sanity`.
 */
export declare const getPublishedId: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const getReleaseDocumentIdFromReleaseId: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver`. This export is `@internal` and can change or disappear in any release.
 */
export declare const getReleaseIdFromReleaseDocumentId: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const getReleaseTone: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const getSchemaTypeTitle: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const getSearchableTypes: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const getSelectedVariant: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const getTargetDocument: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const getTargetScopeId: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const getTargetSiblings: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const getTemplatePermissions: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const getValueAtPath: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const getValueError: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const getVariantPublishedSibling: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const getVariantStickyParams: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver`. This export is `@internal` and can change or disappear in any release.
 */
export declare const getVariantTitle: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const getVariantType: never
/**
 * @deprecated Moved to `@sanity/client/csm`. Import `{getVersionFromId}` from `@sanity/client/csm` instead of `sanity`.
 */
export declare const getVersionFromId: never
/**
 * @deprecated Moved to `@sanity/client/csm`. Import `{getVersionId}` from `@sanity/client/csm` instead of `sanity`.
 */
export declare const getVersionId: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const getVersionInlineBadge: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const getWorkspaceIdentifier: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const globalScope: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const grantsPermissionOn: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const hasCommentMessageValue: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const idMatchesPerspective: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const initialDocumentFieldActions: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const isAddedItemDiff: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const isAgentBundleName: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const isArray: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const isAuthStore: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const isBuilder: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const isCardinalityOnePerspective: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver`. This export is `@internal` and can change or disappear in any release.
 */
export declare const isCardinalityOneRelease: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const isClientRequestError: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const isCookielessCompatibleLoginMethod: never
/**
 * @deprecated Removed in v7.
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
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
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
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver`. This export is `@internal` and can change or disappear in any release.
 */
export declare const isDev: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const isDocumentInSelectedVariant: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const isDocumentLimitError: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const isDraft: never
/**
 * @deprecated Moved to `@sanity/client/csm`. Import `{isDraftId}` from `@sanity/client/csm` instead of `sanity`.
 */
export declare const isDraftId: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const isDraftPerspective: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const isEditDocumentVersionEvent: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const isEmptyObject: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const isFieldChange: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const isGoingToUnpublish: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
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
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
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
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const isNetworkError: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const isNewDocument: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const isNonNullable: never
/**
 * @deprecated Removed in v7.
 */
export declare const isNonSelectableTerminalEvent: never
/**
 * @deprecated Moved to `@sanity/types`. Import `{isPatchMutation}` from `@sanity/types` instead of `sanity`.
 */
export declare const isPatchMutation: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const isPausedCardinalityOneRelease: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const isPerspectiveRaw: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const isPerspectiveWriteable: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const isProd: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const isPublishDocumentVersionEvent: never
/**
 * @deprecated Moved to `@sanity/client/csm`. Import `{isPublishedId}` from `@sanity/client/csm` instead of `sanity`.
 */
export declare const isPublishedId: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const isPublishedPerspective: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver`. This export is `@internal` and can change or disappear in any release.
 */
export declare const isRecord: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const isReleaseDocument: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const isReleasePerspective: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const isReleaseScheduledOrScheduling: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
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
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const isString: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const isSystemBundle: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const isSystemBundleName: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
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
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const isTruthy: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const isUnauthorizedError: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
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
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const isValidAnnouncementAudience: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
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
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const isVariantId: never
/**
 * @deprecated Moved to `@sanity/client/csm`. Import `{isVersionId}` from `@sanity/client/csm` instead of `sanity`.
 */
export declare const isVersionId: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const joinPath: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const listenQuery: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const listenerGate: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const matchWorkspace: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const measureFirstEmission: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const measureFirstMatch: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const mergeParseErrors: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const newDraftFrom: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const noop: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const normalizeIndexSegment: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const normalizeIndexTupleSegment: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const normalizeKeySegment: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const normalizePathSegment: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const onRetry: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver`. This export is `@internal` and can change or disappear in any release.
 */
export declare const operationEvents: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const operatorDefinitions: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const parseRetryAfter: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const parseStudioDiagnostics: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const passthroughErrorHandler: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const pathsAreEqual: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const pauseWhileDocumentHidden: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const prefixPath: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const prepareConfig: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const prepareForPreview: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const prepareTemplates: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const reconnectListener: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const remoteSnapshots: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const removeDupes: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const removeMissingReferences: never
/**
 * @deprecated Moved to `sanity/i18n`. Import `{removeUndefinedLocaleResources}` from `sanity/i18n` instead of `sanity`.
 */
export declare const removeUndefinedLocaleResources: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const resolveConditionalProperty: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/cli`. Import `{resolveConfig}` from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/cli` instead of `sanity`. This export is `@internal` and can change or disappear in any release.
 */
export declare const resolveConfig: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const resolveDiffComponent: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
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
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const resolveSchemaTypes: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const retryTransientFetch: never
/**
 * @deprecated Moved to `@sanity/types`. Import `{searchStrategies}` from `@sanity/types` instead of `sanity`.
 */
export declare const searchStrategies: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const selectUpstreamVersion: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const serializeError: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const setAtPath: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const sliceString: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const snapshotPair: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver`. This export is `@internal` and can change or disappear in any release.
 */
export declare const sortReleases: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const supportsTouch: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const toMutationPatches: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver`. This export is `@internal` and can change or disappear in any release.
 */
export declare const truncateString: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const uncaughtErrorHandler: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const unstable_useObserveDocument: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const unstable_useValuePreview: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const uploadSchema: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const usEnglishLocale: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver`. This export is `@internal` and can change or disappear in any release.
 */
export declare const useActiveReleases: never
/**
 * @deprecated Removed in v7. Use `useWorkspace` from `sanity` instead: it returns the workspace the studio is currently showing.
 */
export declare const useActiveWorkspace: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const useAgentVersionDisplay: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const useAllReleases: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const useAllVariants: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const useAnnotationColor: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const useArchivedReleases: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const useCanvasNavigate: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const useChangeIndicatorsReportedValues: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const useChangeIndicatorsReporter: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const useColorScheme: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const useColorSchemeInternalValue: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const useColorSchemeOptions: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const useColorSchemeSetValue: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const useComlinkStore: never
/**
 * @deprecated Removed in v7. `comments: {legacy: true}` still selects the legacy comments UI inside the studio.
 */
export declare const useComments: never
/**
 * @deprecated Removed in v7. Studio sets up comments for every document and task itself, and this is internal to Studio now. To turn comments off for a document type, use the `document.comments.enabled` config option. `comments: {legacy: true}` still selects the legacy comments inside the studio.
 */
export declare const useCommentsEnabled: never
/**
 * @deprecated Removed in v7, together with `useCommentsEnabled`: Comments API is the default, and Studio sets up comments for every document and task itself, so both are internal to Studio now. To turn comments off for a document type, use the `document.comments.enabled` config option. `comments: {legacy: true}` still selects the legacy comments inside the studio.
 */
export declare const useCommentsEnabledV2: never
/**
 * @deprecated Removed in v7. Studio sets up comments for every document and task itself, and this is internal to Studio now. `comments: {legacy: true}` still selects the legacy comments inside the studio.
 */
export declare const useCommentsMode: never
/**
 * @deprecated Removed in v7, together with `useCommentsMode`: Comments API is the default, and Studio sets up comments for every document and task itself, so both are internal to Studio now. `comments: {legacy: true}` still selects the legacy comments inside the studio.
 */
export declare const useCommentsModeV2: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const useCommentsSelectedPath: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const useCommentsTelemetry: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const useConditionalToast: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const useConfigContextFromSource: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const useConnectionState: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const useConnectionStatusStore: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const useCopyErrorDetails: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const useCreatableVariantInitialValue: never
/**
 * @deprecated Moved to `sanity/i18n`. Import `{useCurrentLocale}` from `sanity/i18n` instead of `sanity`.
 */
export declare const useCurrentLocale: never
/**
 * @deprecated Removed in v7.
 */
export declare const useDidUpdate: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const useDiffAnnotationColor: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const useDivergenceNavigator: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const useDocumentChange: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const useDocumentDivergences: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const useDocumentForm: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const useDocumentIdStack: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const useDocumentLimitsUpsellContext: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const useDocumentOperation: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const useDocumentOperationEvent: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const useDocumentPairPermissions: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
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
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const useDocumentSyncState: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const useDocumentType: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const useDocumentValuePermissions: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const useDocumentValues: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const useDocumentVersionTitle: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const useEditState: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const useEnhancedObjectDialog: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const useEvents: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const useEventsStore: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const useExcludedPerspective: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const useFeatureEnabled: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const useFeedback: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const useFieldActions: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const useFilteredReleases: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const useFormCallbacks: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const useFormState: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const useFormatRelativeLocalePublishDate: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const useGetI18nText: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const useGlobalCopyPasteElementHandler: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const useGlobalPresence: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const useHistoryStore: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const useHoveredField: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const useI18nText: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const useInStudioFeedback: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const useInitialValue: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver`. This export is `@internal` and can change or disappear in any release.
 */
export declare const useInitialValueResolverContext: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const useIsReleaseActive: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const useKeyValueStore: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const useLoadable: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const useLocale: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const useManageFavorite: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const useMiddlewareComponents: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const useNavigateToCanvasDoc: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const useOnScroll: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const useParseErrorForPath: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const useParseErrors: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const usePauseToEditScheduledDraft: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const usePausedScheduledDraft: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const usePortalBoundary: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const usePreviewCard: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const useProject: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const useProjectDatasets: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const useProjectStore: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const useReconnectingToast: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const useReferenceInputOptions: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver`. This export is `@internal` and can change or disappear in any release.
 */
export declare const useRelativeTime: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const useReleasesIds: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const useReleasesToolAvailable: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const useRenderingContextStore: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const useReportParseError: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const useResolveInitialValueForType: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const useResourceCache: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const useRetryCountdown: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const useReviewChanges: never
/**
 * @deprecated Removed in v7.
 */
export declare const useRovingFocus: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const useScheduledDraftDocument: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver`. This export is `@internal` and can change or disappear in any release.
 */
export declare const useScheduledDraftsEnabled: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const useSearchMachine: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const useSearchMaxFieldDepth: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const useSearchState: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver`. This export is `@internal` and can change or disappear in any release.
 */
export declare const useSetPerspective: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const useSetVariant: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const useShallowUnique: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const useSingleDocRelease: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const useSource: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const useStudioFeedbackTags: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const useStudioUrl: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const useSyncState: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const useTargetDocumentState: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const useTargetScopeId: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const useTelemetryConsent: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver`. This export is `@internal` and can change or disappear in any release.
 */
export declare const useTemplatePermissions: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const useTemplatePermissionsFromHookFactory: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const useThrottledCallback: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const useTimeAgo: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver`. This export is `@internal` and can change or disappear in any release.
 */
export declare const useTimeZone: never
/**
 * @deprecated Removed in v7 with the legacy document history timeline. Document history always uses the events API: `useEventsStore` and `EventsStore` from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy` (`@internal`, can change or disappear in any release), only from code that is loaded lazily, so the studio's initial load is not slowed down.
 */
export declare const useTimelineSelector: never
/**
 * @deprecated Removed in v7 with the legacy document history timeline. Document history always uses the events API: `useEventsStore` and `EventsStore` from `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy` (`@internal`, can change or disappear in any release), only from code that is loaded lazily, so the studio's initial load is not slowed down.
 */
export declare const useTimelineStore: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const useTrackerStore: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const useTrackerStoreReporter: never
/**
 * @deprecated Moved to `sanity/i18n`. Import `{useTranslation}` from `sanity/i18n` instead of `sanity`.
 */
export declare const useTranslation: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const useUnique: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`. Import it only from code that is loaded lazily (a tool, an input, a document component), so the studio's initial load is not slowed down. This export is `@internal` and can change or disappear in any release.
 */
export declare const useUnstableObserveDocument: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const useUser: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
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
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const useVersionOperations: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const useVersionRelease: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const useVirtualizerScrollInstance: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const useVisibleWorkspaces: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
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
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const validateBasePaths: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const validateNames: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const validateStructureNodeId: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const validateWorkspaces: never
/**
 * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver`. This export is `@internal` and can change or disappear in any release.
 */
export declare const validation: never
/**
 * @deprecated Removed in v7. This was `@internal` and is no longer exported.
 */
export declare const visitDiff: never
// </tombstones>
