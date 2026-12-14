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
export {useCanvasNavigate} from '../../core/canvas/useCanvasNavigate'
export {useNavigateToCanvasDoc} from '../../core/canvas/useNavigateToCanvasDoc'
export {getDocumentIdForCanvasLink} from '../../core/canvas/utils/getDocumentIdForCanvasLink'
export {ChangeFieldWrapper} from '../../core/changeIndicators/ChangeFieldWrapper'
export {ChangeIndicator} from '../../core/changeIndicators/ChangeIndicator'
export {ChangeConnectorRoot} from '../../core/changeIndicators/overlay/ChangeConnectorRoot'
export {
  ChangeIndicatorsTracker,
  useChangeIndicatorsReportedValues,
  useChangeIndicatorsReporter,
} from '../../core/changeIndicators/tracker'
export {CommentsProvider as CommentsProviderV2} from '../../core/comments-v2/context/comments/CommentsProvider'
export {CommentsEnabledProvider as CommentsEnabledProviderV2} from '../../core/comments-v2/context/enabled/CommentsEnabledProvider'
export {useCommentsEnabled as useCommentsEnabledV2} from '../../core/comments-v2/hooks/useCommentsEnabled'
export {useCommentsMode as useCommentsModeV2} from '../../core/comments-v2/hooks/useCommentsMode'
export {CommentDeleteDialog} from '../../core/comments/components/CommentDeleteDialog'
export {CommentDisabledIcon} from '../../core/comments/components/icons/CommentDisabledIcon'
export {CommentsList} from '../../core/comments/components/list/CommentsList'
export {CommentInput} from '../../core/comments/components/pte/comment-input/CommentInput'
export {CommentInlineHighlightSpan} from '../../core/comments/components/pte/CommentInlineHighlightSpan'
export {COMMENTS_INSPECTOR_NAME} from '../../core/comments/constants'
export {CommentsAuthoringPathProvider} from '../../core/comments/context/authoring-path/CommentsAuthoringPathProvider'
export {CommentsProvider} from '../../core/comments/context/comments/CommentsProvider'
export {CommentsEnabledProvider} from '../../core/comments/context/enabled/CommentsEnabledProvider'
export {CommentsSelectedPathProvider} from '../../core/comments/context/selected-path/CommentsSelectedPathProvider'
export {hasCommentMessageValue, isTextSelectionComment} from '../../core/comments/helpers'
export {useComments} from '../../core/comments/hooks/useComments'
export {useCommentsEnabled} from '../../core/comments/hooks/useCommentsEnabled'
export {useCommentsMode} from '../../core/comments/hooks/useCommentsMode'
export {useCommentsSelectedPath} from '../../core/comments/hooks/useCommentsSelectedPath'
export {useCommentsTelemetry} from '../../core/comments/hooks/useCommentsTelemetry'
export {buildCommentRangeDecorations} from '../../core/comments/utils/inline-comments/buildCommentRangeDecorations'
export {buildRangeDecorationSelectionsFromComments} from '../../core/comments/utils/inline-comments/buildRangeDecorationSelectionsFromComments'
export {buildTextSelectionFromFragment} from '../../core/comments/utils/inline-comments/buildTextSelectionFromFragment'
export {BetaBadge} from '../../core/components/BetaBadge'
export {CapabilityGate} from '../../core/components/CapabilityGate'
export {AutoCollapseMenu, CollapseMenu} from '../../core/components/collapseMenu/CollapseMenu'
export {CollapseMenuButton} from '../../core/components/collapseMenu/CollapseMenuButton'
export {CommandList} from '../../core/components/commandList/CommandList'
export {DashboardLink} from '../../core/components/DashboardLink'
export {Delay} from '../../core/components/Delay'
export {DocumentVersionIcons} from '../../core/components/documentStatus/DocumentVersionIcons'
export {DocumentVersionsStatus} from '../../core/components/documentStatus/DocumentVersionsStatus'
export {DocumentVersionsStatusIndicator} from '../../core/components/documentStatusIndicator/DocumentVersionsStatusIndicator'
export {ErrorActions} from '../../core/components/errorActions/ErrorActions'
export {
  serializeError,
  useCopyErrorDetails,
} from '../../core/components/errorActions/useCopyErrorDetails'
export {GetHookCollectionState} from '../../core/components/hookCollection/GetHookCollectionState'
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
export {
  useTrackerStore,
  useTrackerStoreReporter,
} from '../../core/components/react-track-elements/hooks'
export {RelativeTime} from '../../core/components/RelativeTime'
export {Resizable} from '../../core/components/resizer/Resizable'
export {useRovingFocus} from '../../core/components/rovingFocus/useRovingFocus'
export {ScrollContainer} from '../../core/components/scroll/scrollContainer'
export {TimeZoneButton} from '../../core/components/timeZone/timeZoneButton/TimeZoneButton'
export {TooltipOfDisabled} from '../../core/components/TooltipOfDisabled'
export {LegacyLayerProvider} from '../../core/components/transitional/LegacyLayerProvider'
export {useZIndex} from '../../core/components/zOffsets/useZIndex'
export {useMiddlewareComponents} from '../../core/config/components/useMiddlewareComponents'
export {ConfigPropertyError} from '../../core/config/ConfigPropertyError'
export {ConfigResolutionError} from '../../core/config/ConfigResolutionError'
export {initialDocumentFieldActions} from '../../core/config/document/fieldActions/index'
export {documentFieldActionsReducer} from '../../core/config/document/fieldActions/reducer'
export {getDocumentVersionType} from '../../core/config/document/useConfiguredDocumentActionIds'
export {flattenConfig} from '../../core/config/flattenConfig'
export {prepareConfig} from '../../core/config/prepareConfig'
export {createWorkspaceFromConfig} from '../../core/config/resolveConfig'
export {resolveSchemaTypes} from '../../core/config/resolveSchemaTypes'
export {
  getConfigContextFromWorkspace,
  useConfigContextFromWorkspace,
} from '../../core/config/useConfigContextFromWorkspace'
export {useDivergenceNavigator} from '../../core/divergence/divergenceNavigator'
export {DocumentGroupInventory} from '../../core/documentGroupInventory/components/DocumentGroupInventory'
export {DocumentGroupInventoryFeedbackAction} from '../../core/documentGroupInventory/components/DocumentGroupInventoryFeedbackAction'
export {FeedbackDialog} from '../../core/feedback/components/FeedbackDialog'
export {StudioFeedbackDialog} from '../../core/feedback/components/StudioFeedbackDialog'
export {useStudioFeedbackTags} from '../../core/feedback/hooks/useStudioFeedbackTags'
export {
  getAnnotationAtPath,
  getAnnotationColor,
  visitDiff,
} from '../../core/field/diff/annotations/helpers'
export {useAnnotationColor, useDiffAnnotationColor} from '../../core/field/diff/annotations/hooks'
export {ChangeBreadcrumb} from '../../core/field/diff/components/ChangeBreadcrumb'
export {ChangeList} from '../../core/field/diff/components/ChangeList'
export {ChangeResolver, GroupChange} from '../../core/field/diff/components/ChangeResolver'
export {ChangesError} from '../../core/field/diff/components/ChangesError'
export {ChangeTitleSegment} from '../../core/field/diff/components/ChangeTitleSegment'
export {TIMELINE_ITEM_I18N_KEY_MAPPING} from '../../core/field/diff/components/constants'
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
export {MetaInfo} from '../../core/field/diff/components/MetaInfo'
export {NoChanges} from '../../core/field/diff/components/NoChanges'
export {RevertChangesButton} from '../../core/field/diff/components/RevertChangesButton'
export {RevertChangesConfirmDialog} from '../../core/field/diff/components/RevertChangesConfirmDialog'
export {ValueError} from '../../core/field/diff/components/ValueError'
export {emptyValuesByType, isFieldChange} from '../../core/field/diff/helpers'
export {useDocumentChange} from '../../core/field/diff/hooks/useDocumentChange'
export {resolveDiffComponent} from '../../core/field/diff/resolve/resolveDiffComponent'
export {
  findIndex,
  getItemKey,
  getItemKeySegment,
  getValueAtPath,
  isEmptyObject,
  normalizeIndexSegment,
  normalizeIndexTupleSegment,
  normalizeKeySegment,
  normalizePathSegment,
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
export {
  DivergencesProvider,
  useDocumentDivergences,
} from '../../core/form/contexts/DivergencesProvider'
export {FormValueProvider} from '../../core/form/contexts/FormValue'
export {GetFormValueProvider} from '../../core/form/contexts/GetFormValue'
export {FieldActionMenu} from '../../core/form/field/actions/FieldActionMenu'
export {FieldActionsProvider} from '../../core/form/field/actions/FieldActionsProvider'
export {FieldActionsResolver} from '../../core/form/field/actions/FieldActionsResolver'
export {useFieldActions} from '../../core/form/field/actions/useFieldActions'
export {HoveredFieldProvider} from '../../core/form/field/HoveredFieldProvider'
export {useHoveredField} from '../../core/form/field/useHoveredField'
export {useDidUpdate} from '../../core/form/hooks/useDidUpdate'
export {useVirtualizerScrollInstance} from '../../core/form/inputs/arrays/ArrayOfObjectsInput/List/useVirtualizerScrollInstance'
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
export {getExpandOperations} from '../../core/form/store/utils/getExpandOperations'
export {mergeParseErrors} from '../../core/form/store/utils/mergeParseErrors'
export {
  FormCallbacksProvider,
  useFormCallbacks,
} from '../../core/form/studio/contexts/FormCallbacks'
export {
  ParseErrorsProvider,
  useParseErrorForPath,
  useParseErrors,
  useReportParseError,
} from '../../core/form/studio/contexts/ParseErrors'
export {
  ReferenceInputOptionsProvider,
  useReferenceInputOptions,
} from '../../core/form/studio/contexts/ReferenceInputOptions'
export {
  defaultRenderAnnotation,
  defaultRenderBlock,
  defaultRenderField,
  defaultRenderInlineBlock,
  defaultRenderInput,
  defaultRenderItem,
  defaultRenderPreview,
} from '../../core/form/studio/defaults'
export {FormProvider} from '../../core/form/studio/FormProvider'
export {StudioCrossDatasetReferenceInput as CrossDatasetReferenceInput} from '../../core/form/studio/inputs/crossDatasetReference/StudioCrossDatasetReferenceInput'
export {
  // oxlint-disable-next-line no-deprecated -- still imported by plugins, kept for them
  useEnhancedObjectDialog,
} from '../../core/form/studio/tree-editing/context/enabled/useEnhancedObjectDialog'
export {useDocumentForm} from '../../core/form/useDocumentForm'
export {fromMutationPatches, toMutationPatches} from '../../core/form/utils/mutationPatch'
export {decodePath, encodePath} from '../../core/form/utils/path'
export {TransformPatches} from '../../core/form/utils/TransformPatches'
export {useConditionalToast} from '../../core/hooks/useConditionalToast'
export {connectionState, useConnectionState} from '../../core/hooks/useConnectionState'
export {useDocumentIdStack} from '../../core/hooks/useDocumentIdStack'
export {useDocumentOperation} from '../../core/hooks/useDocumentOperation'
export {useDocumentOperationEvent} from '../../core/hooks/useDocumentOperationEvent'
export {deriveDocumentSyncState, useDocumentSyncState} from '../../core/hooks/useDocumentSyncState'
export {useDocumentVersionTitle} from '../../core/hooks/useDocumentVersionTitle'
export {useEditState} from '../../core/hooks/useEditState'
export {useFeatureEnabled} from '../../core/hooks/useFeatureEnabled'
export {useFilteredReleases} from '../../core/hooks/useFilteredReleases'
export {useGlobalCopyPasteElementHandler} from '../../core/hooks/useGlobalCopyPasteElementHandler'
export {useManageFavorite} from '../../core/hooks/useManageFavorite'
export {useReconnectingToast} from '../../core/hooks/useReconnectingToast'
export {useReviewChanges} from '../../core/hooks/useReviewChanges'
export {useStudioUrl} from '../../core/hooks/useStudioUrl'
export {useSyncState} from '../../core/hooks/useSyncState'
export {
  getCreatableVariantTarget,
  getPairTarget,
  getTargetScopeId,
  getTargetSiblings,
  useTargetDocumentState,
} from '../../core/hooks/useTargetDocumentState'
export {useTargetScopeId} from '../../core/hooks/useTargetScopeId'
export {
  // oxlint-disable-next-line no-deprecated -- only the boolean overload is deprecated
  useValidationStatus,
} from '../../core/hooks/useValidationStatus'
export {useVersionRelease} from '../../core/hooks/useVersionRelease'
export {LocaleProvider, LocaleProviderBase} from '../../core/i18n/components/LocaleProvider'
export {useGetI18nText} from '../../core/i18n/hooks/useGetI18nText'
export {useI18nText} from '../../core/i18n/hooks/useI18nText'
export {useLocale} from '../../core/i18n/hooks/useLocale'
export {usEnglishLocale} from '../../core/i18n/locales'
export {useDocumentLimitsUpsellContext} from '../../core/limits/context/documents/DocumentLimitUpsellProvider'
export {isDocumentLimitError} from '../../core/limits/context/documents/isDocumentLimitError'
export {getSelectedVariant} from '../../core/perspective/getSelectedVariant'
export {isPerspectiveWriteable} from '../../core/perspective/isPerspectiveWriteable'
export {ReleasesNav} from '../../core/perspective/navbar/releases/ReleasesNav'
export {useExcludedPerspective} from '../../core/perspective/useExcludedPerspective'
export {useSetVariant} from '../../core/perspective/useSetVariant'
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
export {
  // oxlint-disable-next-line no-deprecated -- still imported by plugins, kept for them
  unstable_useValuePreview,
  useValuePreview,
} from '../../core/preview/useValuePreview'
export {getPreviewPaths} from '../../core/preview/utils/getPreviewPaths'
export {getPreviewStateObservable} from '../../core/preview/utils/getPreviewStateObservable'
export {getPreviewValueWithFallback} from '../../core/preview/utils/getPreviewValueWithFallback'
export {prepareForPreview} from '../../core/preview/utils/prepareForPreview'
export {Chip} from '../../core/releases/components/Chip'
export {VersionChip} from '../../core/releases/components/documentHeader/VersionChip'
export {ReleaseAvatar} from '../../core/releases/components/ReleaseAvatar'
export {ReleaseTitle} from '../../core/releases/components/ReleaseTitle'
export {VersionInlineBadge} from '../../core/releases/components/VersionInlineBadge'
export {useFormatRelativeLocalePublishDate} from '../../core/releases/hooks/useFormatRelativeLocalePublishDate'
export {useVersionOperations} from '../../core/releases/hooks/useVersionOperations'
export {RELEASES_INTENT} from '../../core/releases/plugin/index'
export {isReleaseDocument} from '../../core/releases/store/types'
export {useAllReleases} from '../../core/releases/store/useAllReleases'
export {useArchivedReleases} from '../../core/releases/store/useArchivedReleases'
export {useReleasesIds} from '../../core/releases/store/useReleasesIds'
export {LATEST, PUBLISHED} from '../../core/releases/util/const'
export {getReleaseDocumentIdFromReleaseId} from '../../core/releases/util/getReleaseDocumentIdFromReleaseId'
export {getReleaseTone} from '../../core/releases/util/getReleaseTone'
export {isGoingToUnpublish} from '../../core/releases/util/isGoingToUnpublish'
export {isReleasePerspective} from '../../core/releases/util/releasesClient'
export {
  formatRelativeLocalePublishDate,
  isDraftPerspective,
  isPublishedPerspective,
  isReleaseScheduledOrScheduling,
} from '../../core/releases/util/util'
export {useReleasesToolAvailable} from '../../core/schedules/hooks/useReleasesToolAvailable'
export {getSchemaTypeTitle} from '../../core/schema/helpers'
export {compileFieldPath} from '../../core/search/common/compileFieldPath'
export {getSearchableTypes} from '../../core/search/common/getSearchableTypes'
export {defineSearchMachine} from '../../core/search/searchMachine'
export {useSearchMachine} from '../../core/search/useSearchMachine'
export {
  SingleDocReleaseProvider,
  useSingleDocRelease,
} from '../../core/singleDocRelease/context/SingleDocReleaseProvider'
export {usePausedScheduledDraft} from '../../core/singleDocRelease/hooks/usePausedScheduledDraft'
export {usePauseToEditScheduledDraft} from '../../core/singleDocRelease/hooks/usePauseToEditScheduledDraft'
export {useScheduledDraftDocument} from '../../core/singleDocRelease/hooks/useScheduledDraftDocument'
export {isAgentBundleName} from '../../core/store/agent/createAgentBundlesStore'
export {useAgentVersionDisplay} from '../../core/store/agent/useAgentVersionDisplay'
export {isCookielessCompatibleLoginMethod} from '../../core/store/auth/legacy/asserters'
export {_createLegacyAuthStore as _createAuthStore} from '../../core/store/auth/legacy/createLegacyAuthStore'
export {createMockAuthStore} from '../../core/store/auth/mock/createMockAuthStore'
export {isAuthStore} from '../../core/store/auth/utils/asserters'
export {
  CONNECTING,
  createConnectionStatusStore,
  onRetry,
} from '../../core/store/connection-status/connection-status-store'
export {
  useComlinkStore,
  useConnectionStatusStore,
  useHistoryStore,
  useProjectStore,
  useRenderingContextStore,
  useUserStore,
} from '../../core/store/datastores'
export {createBufferedDocument} from '../../core/store/document/buffered-doc/createBufferedDocument'
export {createObservableBufferedDocument} from '../../core/store/document/buffered-doc/createObservableBufferedDocument'
export {editState} from '../../core/store/document/document-pair/editState'
export {emitOperation} from '../../core/store/document/document-pair/operationEvents'
export {remoteSnapshots} from '../../core/store/document/document-pair/remoteSnapshots'
export {snapshotPair} from '../../core/store/document/document-pair/snapshotPair'
export {createDocumentStore} from '../../core/store/document/document-store'
export {getPairListener} from '../../core/store/document/getPairListener'
export {useDocumentType} from '../../core/store/document/hooks/useDocumentType'
export {useDocumentValues} from '../../core/store/document/hooks/useDocumentValues'
export {getInitialValueStream} from '../../core/store/document/initialValue/initialValue'
export {isNewDocument} from '../../core/store/document/isNewDocument'
export {listenQuery} from '../../core/store/document/listenQuery'
export {selectUpstreamVersion} from '../../core/store/document/selectUpstreamVersion'
export {useInitialValue} from '../../core/store/document/useInitialValue'
export {useResolveInitialValueForType} from '../../core/store/document/useResolveInitialValueForType'
export {EventsProvider, useEvents} from '../../core/store/events/EventsProvider'
export {
  isCreateDocumentVersionEvent,
  isCreateLiveDocumentEvent,
  isDeleteDocumentGroupEvent,
  isDeleteDocumentVersionEvent,
  isEditDocumentVersionEvent,
  isNonSelectableTerminalEvent,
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
  useDocumentPairPermissionsFromHookFactory,
} from '../../core/store/grants/documentPairPermissions'
export {
  getDocumentValuePermissions,
  useDocumentValuePermissions,
} from '../../core/store/grants/documentValuePermissions'
export {createGrantsStore, grantsPermissionOn} from '../../core/store/grants/grantsStore'
export {
  getTemplatePermissions,
  useTemplatePermissionsFromHookFactory,
} from '../../core/store/grants/templatePermissions'
export {
  createHistoryStore,
  removeMissingReferences,
} from '../../core/store/history/createHistoryStore'
export {
  LISTENER_PAUSE_GRACE_PERIOD,
  listenerGate,
  pauseWhileDocumentHidden,
} from '../../core/store/listenerGate/listenerGate'
export {createPresenceStore} from '../../core/store/presence/presence-store'
export {useDocumentPresence} from '../../core/store/presence/useDocumentPresence'
export {useGlobalPresence} from '../../core/store/presence/useGlobalPresence'
export {createProjectStore, getProjectGrants} from '../../core/store/project/projectStore'
export {useProject} from '../../core/store/project/useProject'
export {ResourceCacheProvider, useResourceCache} from '../../core/store/ResourceCacheProvider'
export {useUser} from '../../core/store/user/hooks'
export {createUserStore} from '../../core/store/user/userStore'
export {ActiveWorkspaceMatcher} from '../../core/studio/activeWorkspaceMatcher/ActiveWorkspaceMatcher'
export {matchWorkspace} from '../../core/studio/activeWorkspaceMatcher/matchWorkspace'
export {AddonDatasetProvider} from '../../core/studio/addonDataset/AddonDatasetProvider'
export {
  ColorSchemeLocalStorageProvider,
  useColorSchemeInternalValue,
  useColorSchemeOptions,
  useColorSchemeSetValue,
} from '../../core/studio/colorScheme'
export {DiagnosticsReport} from '../../core/studio/components/navbar/resources/DiagnosticsReport'
export {Filters} from '../../core/studio/components/navbar/search/components/filters/Filters'
export {SearchHeader} from '../../core/studio/components/navbar/search/components/SearchHeader'
export {SearchPopover} from '../../core/studio/components/navbar/search/components/SearchPopover'
export {SearchResultItemPreview} from '../../core/studio/components/navbar/search/components/searchResults/item/SearchResultItemPreview'
export {SearchProvider} from '../../core/studio/components/navbar/search/contexts/search/SearchProvider'
export {useSearchState} from '../../core/studio/components/navbar/search/contexts/search/useSearchState'
export {operatorDefinitions} from '../../core/studio/components/navbar/search/definitions/operators/defaultOperators'
export {
  // oxlint-disable-next-line no-deprecated -- still imported by plugins, kept for them
  useSearchMaxFieldDepth,
} from '../../core/studio/components/navbar/search/hooks/useSearchMaxFieldDepth'
export {SearchButton} from '../../core/studio/components/navbar/search/SearchButton'
export {SearchDialog} from '../../core/studio/components/navbar/search/SearchDialog'
export {StudioToolMenu} from '../../core/studio/components/navbar/tools/StudioToolMenu'
export {CONTENT_RELEASES_TIME_ZONE_SCOPE} from '../../core/studio/constants'
export {parseStudioDiagnostics} from '../../core/studio/diagnostics/parseStudioDiagnostics'
export {StudioDiagnosticsBridge} from '../../core/studio/diagnostics/StudioDiagnosticsBridge'
export {StudioFeedbackProvider} from '../../core/studio/feedback/StudioFeedbackProvider'
export {LiveManifestRegisterProvider} from '../../core/studio/manifest/LiveManifestRegisterProvider'
export {uploadSchema} from '../../core/studio/manifest/uploadSchema'
export {
  classifyConfigError,
  classifyRequestError,
  isClientRequestError,
  isNetworkError,
  parseRetryAfter,
} from '../../core/studio/requestErrors/classify'
export {
  createRequestErrorChannel,
  passthroughErrorHandler,
} from '../../core/studio/requestErrors/createRequestErrorChannel'
export {
  RequestErrorDialog,
  useRetryCountdown,
} from '../../core/studio/requestErrors/RequestErrorDialog'
export {StudioAnnouncementsCard} from '../../core/studio/studioAnnouncements/StudioAnnouncementsCard'
export {StudioAnnouncementsDialog} from '../../core/studio/studioAnnouncements/StudioAnnouncementsDialog'
export {
  isValidAnnouncementAudience,
  isValidAnnouncementRole,
} from '../../core/studio/studioAnnouncements/utils'
export {StudioLayoutComponent} from '../../core/studio/StudioLayoutComponent'
export {useTelemetryConsent} from '../../core/studio/telemetry/useTelemetryConsent'
export {
  UpsellDialogDismissed,
  UpsellDialogLearnMoreCtaClicked,
  UpsellDialogUpgradeCtaClicked,
  UpsellDialogViewed,
} from '../../core/studio/upsell/__telemetry__/upsell.telemetry'
export {type UpsellDataResult} from '../../core/studio/upsell/types'
export {UpsellDescriptionSerializer} from '../../core/studio/upsell/upsellDescriptionSerializer/UpsellDescriptionSerializer'
export {UpsellDialog, type UpsellDialogProps} from '../../core/studio/upsell/UpsellDialog'
export {WorkspaceProvider} from '../../core/studio/workspace'
export {ErrorMessage} from '../../core/studio/workspaceLoader/ErrorMessage'
export {
  useWorkspaceLoader,
  WorkspaceLoader,
} from '../../core/studio/workspaceLoader/WorkspaceLoader'
export {ConfigErrorGate} from '../../core/studio/workspaces/ConfigErrorGate'
export {
  getNamelessWorkspaceIdentifier,
  getWorkspaceIdentifier,
} from '../../core/studio/workspaces/helpers'
export {
  evaluateWorkspaceHidden,
  useVisibleWorkspaces,
} from '../../core/studio/workspaces/useVisibleWorkspaces'
export {
  validateBasePaths,
  validateNames,
  validateWorkspaces,
} from '../../core/studio/workspaces/validateWorkspaces'
export {VisibleWorkspacesProvider} from '../../core/studio/workspaces/VisibleWorkspacesProvider'
export {WorkspacesProvider} from '../../core/studio/workspaces/WorkspacesProvider'
export {IsLastPaneProvider} from '../../core/tasks/context/isLastPane/IsLastPaneProvider'
export {useDocumentPreviewValues} from '../../core/tasks/hooks/useDocumentPreviewValues'
export {
  defaultTemplateForType,
  defaultTemplatesForSchema,
  prepareTemplates,
} from '../../core/templates/prepare'
export {
  DEFAULT_MAX_RECURSION_DEPTH,
  isBuilder,
  RESOLVE_INITIAL_VALUE_TIMEOUT_MS,
  resolveInitialObjectValue,
} from '../../core/templates/resolve'
export {
  // oxlint-disable-next-line no-deprecated -- still imported by plugins, kept for them
  defaultTheme,
} from '../../core/theme/index'
export {useUserColor} from '../../core/user-color/hooks'
export {createUserColorManager} from '../../core/user-color/manager'
export {UserColorManagerProvider} from '../../core/user-color/provider'
export {
  getApiErrorCode,
  isInvalidSessionError,
  isUnauthorizedError,
} from '../../core/util/apiErrors'
export {catchWithCount} from '../../core/util/catchWithCount'
export {
  idMatchesPerspective,
  isSystemBundle,
  isSystemBundleName,
  removeDupes,
} from '../../core/util/draftUtils'
export {EMPTY_ARRAY, EMPTY_OBJECT} from '../../core/util/empty'
export {retryTransientFetch} from '../../core/util/fetchErrors'
export {formatRelativeLocale} from '../../core/util/formatRelativeLocale'
export {getDocumentVersionVariantId} from '../../core/util/getDocumentVersionVariant'
export {getErrorMessage} from '../../core/util/getErrorMessage'
export {getTargetDocument, getVariantPublishedSibling} from '../../core/util/getTargetDocument'
export {globalScope} from '../../core/util/globalScope'
export {isArray} from '../../core/util/isArray'
export {isNonNullable} from '../../core/util/isNonNullable'
export {isString} from '../../core/util/isString'
export {measureFirstEmission, measureFirstMatch} from '../../core/util/measureFirstEmission'
export {reconnectListener} from '../../core/util/reconnectListener'
export {isPausedCardinalityOneRelease} from '../../core/util/releaseUtils'
export {createSWR} from '../../core/util/rxSwr'
export {
  _isCustomDocumentTypeDefinition,
  _isSanityDocumentTypeDefinition,
  _isType,
} from '../../core/util/schemaUtils'
export {escapeField, fieldNeedsEscape, joinPath} from '../../core/util/searchUtils'
export {supportsTouch} from '../../core/util/supportsTouch'
export {sliceString} from '../../core/util/unicodeString'
export {asLoadable, useLoadable} from '../../core/util/useLoadable'
export {useShallowUnique} from '../../core/util/useShallowUnique'
export {useThrottledCallback} from '../../core/util/useThrottledCallback'
export {
  // oxlint-disable-next-line no-deprecated -- still imported by plugins, kept for them
  useUnique,
} from '../../core/util/useUnique'
export {validateStructureNodeId} from '../../core/util/validateStructureNodeId'
export {isDocumentInSelectedVariant} from '../../core/variants/documents/isDocumentInSelectedVariant'
export {useCreatableVariantInitialValue} from '../../core/variants/hooks/useCreatableVariantInitialValue'
export {useVariantDocumentOperations} from '../../core/variants/hooks/useVariantDocumentOperations'
export {useAllVariants} from '../../core/variants/store/useAllVariants'
export {filterVariantsForSearch, isDefaultVariant} from '../../core/variants/tool/util'
export {isVariantId} from '../../core/variants/types'
export {encodeVariantLinkParam} from '../../core/variants/util/variantSelection'
export {DEFAULT_VARIANT_TYPE_KEY, getVariantType} from '../../core/variants/util/variantType'
export {
  STUDIO_RESIZE_TRANSITION_TYPE,
  STUDIO_SCHEME_TRANSITION_TYPE,
  STUDIO_SKIP_TRANSITION_TYPE,
} from '../../core/viewTransitions/transitionTypes'
export {
  Autocomplete,
  Badge,
  type BadgeTone,
  BoundaryElementProvider,
  Box,
  Button,
  type ButtonProps,
  type ButtonTone,
  Card,
  type CardTone,
  Code,
  type CodeProps,
  Container,
  Dialog,
  type DialogProps,
  Flex,
  Grid,
  Heading,
  Hotkeys,
  Icon,
  IconButton,
  KitRoot,
  type KitTheme,
  Label,
  LayerProvider,
  Link,
  Menu,
  MenuButton,
  type MenuButtonProps,
  MenuDivider,
  MenuItem,
  type MenuItemProps,
  type MenuProps,
  type Placement,
  Popover,
  type PopoverProps,
  Portal,
  PortalProvider,
  PressArea,
  rem,
  Select,
  Spinner,
  Stack,
  Switch,
  Tab,
  TabList,
  TabPanel,
  Text,
  TextArea,
  TextInput as KitTextInput,
  ToastProvider,
  Tooltip,
  TooltipDelayGroupProvider,
  type TooltipProps,
  useBoundaryElement,
  useClickOutsideEvent,
  useLayer,
  usePortal,
  useTheme,
  useTheme_v2,
  useToast,
  VisuallyHidden,
  VStack,
} from '../../kit'
