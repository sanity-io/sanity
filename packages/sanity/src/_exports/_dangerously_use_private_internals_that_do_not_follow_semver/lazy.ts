/**
 * Private internals of `sanity` that the studio does not need to render its login screen or its
 * first page: the document stack (forms and inputs, field diffs and change indicators, presence
 * overlays, comments and tasks UI) and the hooks, dialogs and helpers that render inside a tool or
 * a document.
 *
 * Import this entry only from code that is loaded lazily itself, so the studio's initial load is
 * not slowed down: a `lazy()` tool, input or document component, or a dynamic `import()` with
 * destructured names. A static import from a studio config, or from anything the config imports,
 * makes every studio download this entry before it can show the login screen. The `first-load`
 * and `shell-load` tests in the `@repo/test-exports` workspace check built studios for that.
 *
 * Every export can change or disappear in any release, including patch releases, without notice,
 * without a deprecation period and without being mentioned in the changelog. The contract of
 * `sanity/_dangerously_use_private_internals_that_do_not_follow_semver` applies here too.
 */

export {getProviderTitle} from '@sanity/access-ui'
export {
  DEFAULT_ANNOTATIONS,
  DEFAULT_BLOCK_STYLES,
  DEFAULT_DECORATORS,
  DEFAULT_LIST_TYPES,
} from '@sanity/schema'
export {Rule as ConcreteRuleClass} from '@sanity/validation/_internal'
export {getDocumentIdForCanvasLink} from '../../core/canvas/utils/getDocumentIdForCanvasLink'
export {ChangeFieldWrapper} from '../../core/changeIndicators/ChangeFieldWrapper'
export {ChangeIndicator} from '../../core/changeIndicators/ChangeIndicator'
export {ChangeConnectorRoot} from '../../core/changeIndicators/overlay/ChangeConnectorRoot'
export {ChangeIndicatorsTracker} from '../../core/changeIndicators/tracker'
export {BetaBadge} from '../../core/components/BetaBadge'
export {CapabilityGate} from '../../core/components/CapabilityGate'
export {AutoCollapseMenu, CollapseMenu} from '../../core/components/collapseMenu/CollapseMenu'
export {CollapseMenuButton} from '../../core/components/collapseMenu/CollapseMenuButton'
export {CommandList} from '../../core/components/commandList/CommandList'
export {Delay} from '../../core/components/Delay'
export {DocumentVersionIcons} from '../../core/components/documentStatus/DocumentVersionIcons'
export {DocumentVersionsStatus} from '../../core/components/documentStatus/DocumentVersionsStatus'
export {DocumentVersionsStatusIndicator} from '../../core/components/documentStatusIndicator/DocumentVersionsStatusIndicator'
export {ErrorActions} from '../../core/components/errorActions/ErrorActions'
export {CalendarFilter} from '../../core/components/inputs/DateFilters/calendar/CalendarFilter'
export {DatePicker} from '../../core/components/inputs/DateInputs/DatePicker'
export {PopoverDialog} from '../../core/components/popoverDialog/PopoverDialog'
export {PortalBoundaryProvider} from '../../core/components/portalBoundary/PortalBoundaryProvider'
export {usePortalBoundary} from '../../core/components/portalBoundary/usePortalBoundary'
export {PreviewCard, ReferenceInputPreviewCard} from '../../core/components/previewCard/PreviewCard'
export {CompactPreview} from '../../core/components/previews/general/CompactPreview'
export {BlockImagePreview} from '../../core/components/previews/portableText/BlockImagePreview'
export {BlockPreview} from '../../core/components/previews/portableText/BlockPreview'
export {InlinePreview} from '../../core/components/previews/portableText/InlinePreview'
export {TemplatePreview} from '../../core/components/previews/template/TemplatePreview'
export {CircularProgress} from '../../core/components/progress/CircularProgress'
export {RelativeTime} from '../../core/components/RelativeTime'
export {Resizable} from '../../core/components/resizer/Resizable'
export {TimeZoneButton} from '../../core/components/timeZone/timeZoneButton/TimeZoneButton'
export {TooltipOfDisabled} from '../../core/components/TooltipOfDisabled'
export {useZIndex} from '../../core/components/zOffsets/useZIndex'
export {ConfigPropertyError} from '../../core/config/ConfigPropertyError'
export {ConfigResolutionError} from '../../core/config/ConfigResolutionError'
export {initialDocumentFieldActions} from '../../core/config/document/fieldActions/index'
export {documentFieldActionsReducer} from '../../core/config/document/fieldActions/reducer'
export {getDocumentVersionType} from '../../core/config/document/useConfiguredDocumentActionIds'
export {flattenConfig} from '../../core/config/flattenConfig'
export {prepareConfig} from '../../core/config/prepareConfig'
export {createWorkspaceFromConfig} from '../../core/config/resolveConfig'
export {DocumentGroupInventory} from '../../core/documentGroupInventory/components/DocumentGroupInventory'
export {DocumentGroupInventoryFeedbackAction} from '../../core/documentGroupInventory/components/DocumentGroupInventoryFeedbackAction'
export {FeedbackDialog} from '../../core/feedback/components/FeedbackDialog'
export {StudioFeedbackDialog} from '../../core/feedback/components/StudioFeedbackDialog'
export {getAnnotationAtPath, getAnnotationColor} from '../../core/field/diff/annotations/helpers'
export {useAnnotationColor, useDiffAnnotationColor} from '../../core/field/diff/annotations/hooks'
export {ChangeBreadcrumb} from '../../core/field/diff/components/ChangeBreadcrumb'
export {ChangeList} from '../../core/field/diff/components/ChangeList'
export {ChangeResolver, GroupChange} from '../../core/field/diff/components/ChangeResolver'
export {ChangesError} from '../../core/field/diff/components/ChangesError'
export {ChangeTitleSegment} from '../../core/field/diff/components/ChangeTitleSegment'
export {DiffCard} from '../../core/field/diff/components/DiffCard'
export {DiffErrorBoundary} from '../../core/field/diff/components/DiffErrorBoundary'
export {DiffFromTo} from '../../core/field/diff/components/DiffFromTo'
export {DiffInspectWrapper} from '../../core/field/diff/components/DiffInspectWrapper'
export {DiffString, DiffStringSegment} from '../../core/field/diff/components/DiffString'
export {DiffTooltip} from '../../core/field/diff/components/DiffTooltip'
export {Event} from '../../core/field/diff/components/Event'
export {FallbackDiff} from '../../core/field/diff/components/FallbackDiff'
export {FieldChange} from '../../core/field/diff/components/FieldChange'
export {FromTo} from '../../core/field/diff/components/FromTo'
export {FromToArrow} from '../../core/field/diff/components/FromToArrow'
export {RevertChangesButton} from '../../core/field/diff/components/RevertChangesButton'
export {RevertChangesConfirmDialog} from '../../core/field/diff/components/RevertChangesConfirmDialog'
export {ValueError} from '../../core/field/diff/components/ValueError'
export {emptyValuesByType, isFieldChange} from '../../core/field/diff/helpers'
export {
  findIndex,
  getItemKey,
  getItemKeySegment,
  getValueAtPath,
  isEmptyObject,
  pathsAreEqual,
} from '../../core/field/paths/helpers'
export {getValueError} from '../../core/field/validation/index'
export {FormFieldHeaderText} from '../../core/form/components/formField/FormFieldHeaderText'
export {FormFieldSet} from '../../core/form/components/formField/FormFieldSet'
export {FormFieldStatus} from '../../core/form/components/formField/FormFieldStatus'
export {FormFieldValidationStatus} from '../../core/form/components/formField/FormFieldValidationStatus'
export {FormCell} from '../../core/form/components/layout/FormCell'
export {FormContainer} from '../../core/form/components/layout/FormContainer'
export {FormRow} from '../../core/form/components/layout/FormRow'
export {FormValueProvider} from '../../core/form/contexts/FormValue'
export {GetFormValueProvider} from '../../core/form/contexts/GetFormValue'
export {FieldActionMenu} from '../../core/form/field/actions/FieldActionMenu'
export {FieldActionsProvider} from '../../core/form/field/actions/FieldActionsProvider'
export {FieldActionsResolver} from '../../core/form/field/actions/FieldActionsResolver'
export {useFieldActions} from '../../core/form/field/actions/useFieldActions'
export {VirtualizerScrollInstanceProvider} from '../../core/form/inputs/arrays/ArrayOfObjectsInput/List/VirtualizerScrollInstanceProvider'
export {ArrayOfObjectOptionsInput} from '../../core/form/inputs/arrays/ArrayOfOptionsInput/ArrayOfObjectOptionsInput'
export {ArrayOfOptionsInput} from '../../core/form/inputs/arrays/ArrayOfOptionsInput/ArrayOfOptionsInput'
export {ArrayOfPrimitiveOptionsInput} from '../../core/form/inputs/arrays/ArrayOfOptionsInput/ArrayOfPrimitiveOptionsInput'
export {UniversalArrayInput} from '../../core/form/inputs/arrays/UniversalArrayInput'
export {BooleanInput} from '../../core/form/inputs/BooleanInput'
export {CrossDatasetReferencePreview} from '../../core/form/inputs/CrossDatasetReferenceInput/CrossDatasetReferencePreview'
export {DateInput} from '../../core/form/inputs/DateInputs/DateInput'
export {getCalendarLabels} from '../../core/form/inputs/DateInputs/utils'
export {EmailInput} from '../../core/form/inputs/EmailInput'
export {NumberInput} from '../../core/form/inputs/NumberInput/NumberInput'
export {UpdateReadOnlyPlugin} from '../../core/form/inputs/PortableText/PortableTextInput'
export {CreateButton as CreateReferenceButton} from '../../core/form/inputs/ReferenceInput/CreateButton'
export {ReferenceAutocomplete} from '../../core/form/inputs/ReferenceInput/ReferenceAutocomplete'
export {SelectInput} from '../../core/form/inputs/SelectInput'
export {TagsArrayInput} from '../../core/form/inputs/TagsArrayInput'
export {TelephoneInput} from '../../core/form/inputs/TelephoneInput'
export {TextInput} from '../../core/form/inputs/TextInput'
export {UrlInput} from '../../core/form/inputs/UrlInput'
export {
  FormField,
  FormInput,
  MemberField,
  MemberFieldError,
  MemberFieldSet,
  ObjectInputMember,
  ObjectInputMembers,
} from '../../core/form/lazy'
export {MemberItemError} from '../../core/form/members/array/MemberItemError'
export {
  // oxlint-disable-next-line no-deprecated -- still imported by plugins, kept for them
  ObjectMembers,
} from '../../core/form/members/object/ObjectInputMembers'
export {prefixPath, SANITY_PATCH_TYPE} from '../../core/form/patch/patch'
export {createPatchChannel} from '../../core/form/patch/PatchChannel'
export {resolveConditionalProperty} from '../../core/form/store/conditional-property/resolveConditionalProperty'
export {setAtPath} from '../../core/form/store/stateTreeHelper'
export {useFormState} from '../../core/form/store/useFormState'
export {
  FormCallbacksProvider,
  useFormCallbacks,
} from '../../core/form/studio/contexts/FormCallbacks'
export {
  ReferenceInputOptionsProvider,
  useReferenceInputOptions,
} from '../../core/form/studio/contexts/ReferenceInputOptions'
export {defaultRenderField, defaultRenderInput} from '../../core/form/studio/defaults'
export {FormProvider} from '../../core/form/studio/FormProvider'
export {StudioCrossDatasetReferenceInput as CrossDatasetReferenceInput} from '../../core/form/studio/inputs/crossDatasetReference/StudioCrossDatasetReferenceInput'
export {useDocumentForm} from '../../core/form/useDocumentForm'
export {fromMutationPatches, toMutationPatches} from '../../core/form/utils/mutationPatch'
export {decodePath, encodePath} from '../../core/form/utils/path'
export {TransformPatches} from '../../core/form/utils/TransformPatches'
export {useConditionalToast} from '../../core/hooks/useConditionalToast'
export {connectionState, useConnectionState} from '../../core/hooks/useConnectionState'
export {useDocumentOperation} from '../../core/hooks/useDocumentOperation'
export {useDocumentOperationEvent} from '../../core/hooks/useDocumentOperationEvent'
export {deriveDocumentSyncState, useDocumentSyncState} from '../../core/hooks/useDocumentSyncState'
export {useEditState} from '../../core/hooks/useEditState'
export {useFeatureEnabled} from '../../core/hooks/useFeatureEnabled'
export {useStudioUrl} from '../../core/hooks/useStudioUrl'
export {useSyncState} from '../../core/hooks/useSyncState'
export {
  getCreatableVariantTarget,
  getPairTarget,
  getTargetScopeId,
  getTargetSiblings,
} from '../../core/hooks/useTargetDocumentState'
export {
  // oxlint-disable-next-line no-deprecated -- only the boolean overload is deprecated
  useValidationStatus,
} from '../../core/hooks/useValidationStatus'
export {useVersionRelease} from '../../core/hooks/useVersionRelease'
export {LocaleProviderBase} from '../../core/i18n/components/LocaleProvider'
export {useGetI18nText} from '../../core/i18n/hooks/useGetI18nText'
export {useI18nText} from '../../core/i18n/hooks/useI18nText'
export {useLocale} from '../../core/i18n/hooks/useLocale'
export {usEnglishLocale} from '../../core/i18n/locales'
export {isDocumentLimitError} from '../../core/limits/context/documents/isDocumentLimitError'
export {getSelectedVariant} from '../../core/perspective/getSelectedVariant'
export {ReleasesNav} from '../../core/perspective/navbar/releases/ReleasesNav'
export {DocumentPreviewPresence} from '../../core/presence/DocumentPreviewPresence'
export {
  FieldPresence,
  FieldPresenceInner,
  // oxlint-disable-next-line no-deprecated -- still imported by plugins, kept for them
  FieldPresenceWithOverlay,
} from '../../core/presence/FieldPresence'
export {PresenceOverlay} from '../../core/presence/overlay/PresenceOverlay'
export {PresenceScope} from '../../core/presence/PresenceScope'
export {Preview} from '../../core/preview/components/Preview'
export {PreviewLoader} from '../../core/preview/components/PreviewLoader'
export {SanityDefaultPreview} from '../../core/preview/components/SanityDefaultPreview'
export {createDocumentPreviewStore} from '../../core/preview/documentPreviewStore'
export {useUnstableObserveDocument} from '../../core/preview/useObserveDocument'
export {useValuePreview} from '../../core/preview/useValuePreview'
export {getPreviewPaths} from '../../core/preview/utils/getPreviewPaths'
export {getPreviewStateObservable} from '../../core/preview/utils/getPreviewStateObservable'
export {getPreviewValueWithFallback} from '../../core/preview/utils/getPreviewValueWithFallback'
export {prepareForPreview} from '../../core/preview/utils/prepareForPreview'
export {Chip} from '../../core/releases/components/Chip'
export {VersionChip} from '../../core/releases/components/documentHeader/VersionChip'
export {ReleaseAvatar} from '../../core/releases/components/ReleaseAvatar'
export {ReleaseTitle} from '../../core/releases/components/ReleaseTitle'
export {VersionInlineBadge} from '../../core/releases/components/VersionInlineBadge'
export {getReleaseDocumentIdFromReleaseId} from '../../core/releases/util/getReleaseDocumentIdFromReleaseId'
export {getReleaseTone} from '../../core/releases/util/getReleaseTone'
export {isGoingToUnpublish} from '../../core/releases/util/isGoingToUnpublish'
export {isReleasePerspective} from '../../core/releases/util/releasesClient'
export {formatRelativeLocalePublishDate, isDraftPerspective} from '../../core/releases/util/util'
export {getSchemaTypeTitle} from '../../core/schema/helpers'
export {compileFieldPath} from '../../core/search/common/compileFieldPath'
export {getSearchableTypes} from '../../core/search/common/getSearchableTypes'
export {defineSearchMachine} from '../../core/search/searchMachine'
export {SingleDocReleaseProvider} from '../../core/singleDocRelease/context/SingleDocReleaseProvider'
export {usePauseToEditScheduledDraft} from '../../core/singleDocRelease/hooks/usePauseToEditScheduledDraft'
export {isAgentBundleName} from '../../core/store/agent/createAgentBundlesStore'
export {isCookielessCompatibleLoginMethod} from '../../core/store/auth/legacy/asserters'
export {createMockAuthStore} from '../../core/store/auth/mock/createMockAuthStore'
export {isAuthStore} from '../../core/store/auth/utils/asserters'
export {
  CONNECTING,
  createConnectionStatusStore,
} from '../../core/store/connection-status/connection-status-store'
export {useHistoryStore, useProjectStore, useUserStore} from '../../core/store/datastores'
export {createBufferedDocument} from '../../core/store/document/buffered-doc/createBufferedDocument'
export {createObservableBufferedDocument} from '../../core/store/document/buffered-doc/createObservableBufferedDocument'
export {editState} from '../../core/store/document/document-pair/editState'
export {emitOperation} from '../../core/store/document/document-pair/operationEvents'
export {createDocumentStore} from '../../core/store/document/document-store'
export {getPairListener} from '../../core/store/document/getPairListener'
export {useDocumentValues} from '../../core/store/document/hooks/useDocumentValues'
export {getInitialValueStream} from '../../core/store/document/initialValue/initialValue'
export {listenQuery} from '../../core/store/document/listenQuery'
export {useInitialValue} from '../../core/store/document/useInitialValue'
export {useResolveInitialValueForType} from '../../core/store/document/useResolveInitialValueForType'
export {EventsProvider} from '../../core/store/events/EventsProvider'
export {
  isCreateDocumentVersionEvent,
  isCreateLiveDocumentEvent,
  isDeleteDocumentGroupEvent,
  isDeleteDocumentVersionEvent,
  isEditDocumentVersionEvent,
  isPublishDocumentVersionEvent,
  isScheduleDocumentVersionEvent,
  isUnpublishDocumentEvent,
  isUnscheduleDocumentVersionEvent,
  isUpdateLiveDocumentEvent,
} from '../../core/store/events/types'
export {useEventsStore} from '../../core/store/events/useEventsStore'
export {
  getDocumentPairPermissions,
  useDocumentPairPermissions,
} from '../../core/store/grants/documentPairPermissions'
export {
  getDocumentValuePermissions,
  useDocumentValuePermissions,
} from '../../core/store/grants/documentValuePermissions'
export {createGrantsStore, grantsPermissionOn} from '../../core/store/grants/grantsStore'
export {getTemplatePermissions} from '../../core/store/grants/templatePermissions'
export {createHistoryStore} from '../../core/store/history/createHistoryStore'
export {createPresenceStore} from '../../core/store/presence/presence-store'
export {useDocumentPresence} from '../../core/store/presence/useDocumentPresence'
export {createProjectStore, getProjectGrants} from '../../core/store/project/projectStore'
export {useProject} from '../../core/store/project/useProject'
export {useUser} from '../../core/store/user/hooks'
export {createUserStore} from '../../core/store/user/userStore'
export {ActiveWorkspaceMatcher} from '../../core/studio/activeWorkspaceMatcher/ActiveWorkspaceMatcher'
export {
  ColorSchemeLocalStorageProvider,
  useColorSchemeInternalValue,
  useColorSchemeSetValue,
} from '../../core/studio/colorScheme'
export {DiagnosticsReport} from '../../core/studio/components/navbar/resources/DiagnosticsReport'
export {Filters} from '../../core/studio/components/navbar/search/components/filters/Filters'
export {SearchHeader} from '../../core/studio/components/navbar/search/components/SearchHeader'
export {SearchPopover} from '../../core/studio/components/navbar/search/components/SearchPopover'
export {SearchResultItemPreview} from '../../core/studio/components/navbar/search/components/searchResults/item/SearchResultItemPreview'
export {SearchProvider} from '../../core/studio/components/navbar/search/contexts/search/SearchProvider'
export {SearchButton} from '../../core/studio/components/navbar/search/SearchButton'
export {SearchDialog} from '../../core/studio/components/navbar/search/SearchDialog'
export {StudioToolMenu} from '../../core/studio/components/navbar/tools/StudioToolMenu'
export {CONTENT_RELEASES_TIME_ZONE_SCOPE} from '../../core/studio/constants'
export {parseStudioDiagnostics} from '../../core/studio/diagnostics/parseStudioDiagnostics'
export {StudioDiagnosticsBridge} from '../../core/studio/diagnostics/StudioDiagnosticsBridge'
export {StudioFeedbackProvider} from '../../core/studio/feedback/StudioFeedbackProvider'
export {
  classifyConfigError,
  classifyRequestError,
  isClientRequestError,
} from '../../core/studio/requestErrors/classify'
export {createRequestErrorChannel} from '../../core/studio/requestErrors/createRequestErrorChannel'
export {RequestErrorDialog} from '../../core/studio/requestErrors/RequestErrorDialog'
export {StudioAnnouncementsCard} from '../../core/studio/studioAnnouncements/StudioAnnouncementsCard'
export {StudioAnnouncementsDialog} from '../../core/studio/studioAnnouncements/StudioAnnouncementsDialog'
export {StudioLayoutComponent} from '../../core/studio/StudioLayoutComponent'
export {
  UpsellDialogDismissed,
  UpsellDialogLearnMoreCtaClicked,
  UpsellDialogUpgradeCtaClicked,
  UpsellDialogViewed,
} from '../../core/studio/upsell/__telemetry__/upsell.telemetry'
export {type UpsellDataResult} from '../../core/studio/upsell/types'
export {UpsellDescriptionSerializer} from '../../core/studio/upsell/upsellDescriptionSerializer/UpsellDescriptionSerializer'
export {UpsellDialog, type UpsellDialogProps} from '../../core/studio/upsell/UpsellDialog'
export {ErrorMessage} from '../../core/studio/workspaceLoader/ErrorMessage'
export {WorkspaceLoader} from '../../core/studio/workspaceLoader/WorkspaceLoader'
export {ConfigErrorGate} from '../../core/studio/workspaces/ConfigErrorGate'
export {
  getNamelessWorkspaceIdentifier,
  getWorkspaceIdentifier,
} from '../../core/studio/workspaces/helpers'
export {evaluateWorkspaceHidden} from '../../core/studio/workspaces/useVisibleWorkspaces'
export {validateBasePaths} from '../../core/studio/workspaces/validateWorkspaces'
export {VisibleWorkspacesProvider} from '../../core/studio/workspaces/VisibleWorkspacesProvider'
export {WorkspacesProvider} from '../../core/studio/workspaces/WorkspacesProvider'
export {useDocumentPreviewValues} from '../../core/tasks/hooks/useDocumentPreviewValues'
export {
  defaultTemplateForType,
  defaultTemplatesForSchema,
  prepareTemplates,
} from '../../core/templates/prepare'
export {DEFAULT_MAX_RECURSION_DEPTH, isBuilder} from '../../core/templates/resolve'
export {useUserColor} from '../../core/user-color/hooks'
export {createUserColorManager} from '../../core/user-color/manager'
export {UserColorManagerProvider} from '../../core/user-color/provider'
export {getApiErrorCode} from '../../core/util/apiErrors'
export {catchWithCount} from '../../core/util/catchWithCount'
export {idMatchesPerspective} from '../../core/util/draftUtils'
export {formatRelativeLocale} from '../../core/util/formatRelativeLocale'
export {getDocumentVersionVariantId} from '../../core/util/getDocumentVersionVariant'
export {getErrorMessage} from '../../core/util/getErrorMessage'
export {getTargetDocument, getVariantPublishedSibling} from '../../core/util/getTargetDocument'
export {isArray} from '../../core/util/isArray'
export {isString} from '../../core/util/isString'
export {
  _isCustomDocumentTypeDefinition,
  _isSanityDocumentTypeDefinition,
  _isType,
} from '../../core/util/schemaUtils'
export {escapeField, fieldNeedsEscape} from '../../core/util/searchUtils'
export {sliceString} from '../../core/util/unicodeString'
export {asLoadable, useLoadable} from '../../core/util/useLoadable'
export {
  // oxlint-disable-next-line no-deprecated -- still imported by plugins, kept for them
  useUnique,
} from '../../core/util/useUnique'
export {isDocumentInSelectedVariant} from '../../core/variants/documents/isDocumentInSelectedVariant'
export {useVariantDocumentOperations} from '../../core/variants/hooks/useVariantDocumentOperations'
export {filterVariantsForSearch, isDefaultVariant} from '../../core/variants/tool/util'
export {encodeVariantLinkParam} from '../../core/variants/util/variantSelection'
export {DEFAULT_VARIANT_TYPE_KEY, getVariantType} from '../../core/variants/util/variantType'
export {
  STUDIO_RESIZE_TRANSITION_TYPE,
  STUDIO_SCHEME_TRANSITION_TYPE,
  STUDIO_SKIP_TRANSITION_TYPE,
} from '../../core/viewTransitions/transitionTypes'
