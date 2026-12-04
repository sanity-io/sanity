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

export {
  DEFAULT_ANNOTATIONS,
  DEFAULT_BLOCK_STYLES,
  DEFAULT_DECORATORS,
  DEFAULT_LIST_TYPES,
} from '@sanity/schema'
export {Rule as ConcreteRuleClass} from '@sanity/validation/_internal'
export {ChangeIndicator} from '../../core/changeIndicators/ChangeIndicator'
export {ChangeIndicatorsTracker} from '../../core/changeIndicators/tracker'
export {CommentDisabledIcon} from '../../core/comments/components/icons/CommentDisabledIcon'
export {COMMENTS_INSPECTOR_NAME} from '../../core/comments/constants'
export {CommandList} from '../../core/components/commandList/CommandList'
export {DocumentVersionsStatus} from '../../core/components/documentStatus/DocumentVersionsStatus'
export {DocumentVersionsStatusIndicator} from '../../core/components/documentStatusIndicator/DocumentVersionsStatusIndicator'
export {CalendarFilter} from '../../core/components/inputs/DateFilters/calendar/CalendarFilter'
export {DatePicker} from '../../core/components/inputs/DateInputs/DatePicker'
export {usePortalBoundary} from '../../core/components/portalBoundary/usePortalBoundary'
export {PreviewCard} from '../../core/components/previewCard/PreviewCard'
export {CircularProgress} from '../../core/components/progress/CircularProgress'
export {RelativeTime} from '../../core/components/RelativeTime'
export {TimeZoneButton} from '../../core/components/timeZone/timeZoneButton/TimeZoneButton'
export {useZIndex} from '../../core/components/zOffsets/useZIndex'
export {ConfigResolutionError} from '../../core/config/ConfigResolutionError'
export {flattenConfig} from '../../core/config/flattenConfig'
export {prepareConfig} from '../../core/config/prepareConfig'
export {createWorkspaceFromConfig} from '../../core/config/resolveConfig'
export {getAnnotationAtPath} from '../../core/field/diff/annotations/helpers'
export {useAnnotationColor, useDiffAnnotationColor} from '../../core/field/diff/annotations/hooks'
export {ChangeList} from '../../core/field/diff/components/ChangeList'
export {DiffCard} from '../../core/field/diff/components/DiffCard'
export {DiffFromTo} from '../../core/field/diff/components/DiffFromTo'
export {DiffTooltip} from '../../core/field/diff/components/DiffTooltip'
export {FromTo} from '../../core/field/diff/components/FromTo'
export {ValueError} from '../../core/field/diff/components/ValueError'
export {findIndex, getValueAtPath, pathsAreEqual} from '../../core/field/paths/helpers'
export {FormFieldHeaderText} from '../../core/form/components/formField/FormFieldHeaderText'
export {FormFieldSet} from '../../core/form/components/formField/FormFieldSet'
export {FormFieldValidationStatus} from '../../core/form/components/formField/FormFieldValidationStatus'
export {FormContainer} from '../../core/form/components/layout/FormContainer'
export {FormRow} from '../../core/form/components/layout/FormRow'
export {FormValueProvider} from '../../core/form/contexts/FormValue'
export {FieldActionsProvider} from '../../core/form/field/actions/FieldActionsProvider'
export {FieldActionsResolver} from '../../core/form/field/actions/FieldActionsResolver'
export {useFieldActions} from '../../core/form/field/actions/useFieldActions'
export {VirtualizerScrollInstanceProvider} from '../../core/form/inputs/arrays/ArrayOfObjectsInput/List/VirtualizerScrollInstanceProvider'
export {DateInput} from '../../core/form/inputs/DateInputs/DateInput'
export {getCalendarLabels} from '../../core/form/inputs/DateInputs/utils'
export {NumberInput} from '../../core/form/inputs/NumberInput/NumberInput'
export {CreateButton as CreateReferenceButton} from '../../core/form/inputs/ReferenceInput/CreateButton'
export {ReferenceAutocomplete} from '../../core/form/inputs/ReferenceInput/ReferenceAutocomplete'
export {SelectInput} from '../../core/form/inputs/SelectInput'
export {TextInput} from '../../core/form/inputs/TextInput'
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
export {useDocumentForm} from '../../core/form/useDocumentForm'
export {fromMutationPatches, toMutationPatches} from '../../core/form/utils/mutationPatch'
export {TransformPatches} from '../../core/form/utils/TransformPatches'
export {useConditionalToast} from '../../core/hooks/useConditionalToast'
export {useConnectionState} from '../../core/hooks/useConnectionState'
export {useDocumentOperation} from '../../core/hooks/useDocumentOperation'
export {useDocumentOperationEvent} from '../../core/hooks/useDocumentOperationEvent'
export {useDocumentSyncState} from '../../core/hooks/useDocumentSyncState'
export {useEditState} from '../../core/hooks/useEditState'
export {useFeatureEnabled} from '../../core/hooks/useFeatureEnabled'
export {useStudioUrl} from '../../core/hooks/useStudioUrl'
export {useSyncState} from '../../core/hooks/useSyncState'
export {getTargetSiblings} from '../../core/hooks/useTargetDocumentState'
export {
  // oxlint-disable-next-line no-deprecated -- only the boolean overload is deprecated
  useValidationStatus,
} from '../../core/hooks/useValidationStatus'
export {useVersionRelease} from '../../core/hooks/useVersionRelease'
export {useGetI18nText} from '../../core/i18n/hooks/useGetI18nText'
export {useI18nText} from '../../core/i18n/hooks/useI18nText'
export {useLocale} from '../../core/i18n/hooks/useLocale'
export {usEnglishLocale} from '../../core/i18n/locales'
export {DocumentPreviewPresence} from '../../core/presence/DocumentPreviewPresence'
export {FieldPresence, FieldPresenceInner} from '../../core/presence/FieldPresence'
export {PresenceOverlay} from '../../core/presence/overlay/PresenceOverlay'
export {PresenceScope} from '../../core/presence/PresenceScope'
export {Preview} from '../../core/preview/components/Preview'
export {PreviewLoader} from '../../core/preview/components/PreviewLoader'
export {SanityDefaultPreview} from '../../core/preview/components/SanityDefaultPreview'
export {useUnstableObserveDocument} from '../../core/preview/useObserveDocument'
export {useValuePreview} from '../../core/preview/useValuePreview'
export {getPreviewPaths} from '../../core/preview/utils/getPreviewPaths'
export {getPreviewStateObservable} from '../../core/preview/utils/getPreviewStateObservable'
export {getPreviewValueWithFallback} from '../../core/preview/utils/getPreviewValueWithFallback'
export {prepareForPreview} from '../../core/preview/utils/prepareForPreview'
export {VersionInlineBadge} from '../../core/releases/components/VersionInlineBadge'
export {getReleaseTone} from '../../core/releases/util/getReleaseTone'
export {isReleasePerspective} from '../../core/releases/util/releasesClient'
export {getSearchableTypes} from '../../core/search/common/getSearchableTypes'
export {usePauseToEditScheduledDraft} from '../../core/singleDocRelease/hooks/usePauseToEditScheduledDraft'
export {createMockAuthStore} from '../../core/store/auth/mock/createMockAuthStore'
export {useHistoryStore, useProjectStore, useUserStore} from '../../core/store/datastores'
export {useDocumentValues} from '../../core/store/document/hooks/useDocumentValues'
export {listenQuery} from '../../core/store/document/listenQuery'
export {useInitialValue} from '../../core/store/document/useInitialValue'
export {useResolveInitialValueForType} from '../../core/store/document/useResolveInitialValueForType'
export {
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
export {useDocumentPairPermissions} from '../../core/store/grants/documentPairPermissions'
export {useDocumentValuePermissions} from '../../core/store/grants/documentValuePermissions'
export {useDocumentPresence} from '../../core/store/presence/useDocumentPresence'
export {useProject} from '../../core/store/project/useProject'
export {useUser} from '../../core/store/user/hooks'
export {useColorSchemeInternalValue, useColorSchemeSetValue} from '../../core/studio/colorScheme'
export {DiagnosticsReport} from '../../core/studio/components/navbar/resources/DiagnosticsReport'
export {SearchResultItemPreview} from '../../core/studio/components/navbar/search/components/searchResults/item/SearchResultItemPreview'
export {parseStudioDiagnostics} from '../../core/studio/diagnostics/parseStudioDiagnostics'
export {StudioDiagnosticsBridge} from '../../core/studio/diagnostics/StudioDiagnosticsBridge'
export {type UpsellDataResult} from '../../core/studio/upsell/types'
export {UpsellDescriptionSerializer} from '../../core/studio/upsell/upsellDescriptionSerializer/UpsellDescriptionSerializer'
export {UpsellDialog, type UpsellDialogProps} from '../../core/studio/upsell/UpsellDialog'
export {getNamelessWorkspaceIdentifier} from '../../core/studio/workspaces/helpers'
export {validateBasePaths} from '../../core/studio/workspaces/validateWorkspaces'
export {useDocumentPreviewValues} from '../../core/tasks/hooks/useDocumentPreviewValues'
export {defaultTemplatesForSchema, prepareTemplates} from '../../core/templates/prepare'
export {DEFAULT_MAX_RECURSION_DEPTH} from '../../core/templates/resolve'
export {
  // oxlint-disable-next-line no-deprecated -- still imported by studios and plugins, kept for them
  defaultTheme,
} from '../../core/theme'
export {useUserColor} from '../../core/user-color/hooks'
export {idMatchesPerspective} from '../../core/util/draftUtils'
export {EMPTY_ARRAY} from '../../core/util/empty'
export {getTargetDocument} from '../../core/util/getTargetDocument'
export {isArray} from '../../core/util/isArray'
export {isString} from '../../core/util/isString'
export {
  _isCustomDocumentTypeDefinition,
  _isSanityDocumentTypeDefinition,
  _isType,
} from '../../core/util/schemaUtils'
export {fieldNeedsEscape} from '../../core/util/searchUtils'
export {sliceString} from '../../core/util/unicodeString'
export {asLoadable, useLoadable} from '../../core/util/useLoadable'
export {
  // oxlint-disable-next-line no-deprecated -- still imported by plugins, kept for them
  useUnique,
} from '../../core/util/useUnique'
export {useVariantDocumentOperations} from '../../core/variants/hooks/useVariantDocumentOperations'
export {
  STUDIO_RESIZE_TRANSITION_TYPE,
  STUDIO_SCHEME_TRANSITION_TYPE,
  STUDIO_SKIP_TRANSITION_TYPE,
} from '../../core/viewTransitions/transitionTypes'
