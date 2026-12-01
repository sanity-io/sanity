/**
 * Private internals of `sanity` that do not follow semver.
 *
 * Everything exported from this entry is an implementation detail of Sanity Studio: it is
 * exported because the Studio's own tools and plugins (structure, presentation, vision, …) need
 * it, not because it is meant to be used by studios or third-party plugins. Every export can
 * change or disappear in any release, including patch releases, without notice, without a
 * deprecation period and without being mentioned in the changelog.
 *
 * If you import from this entry anyway: pin an exact `sanity` version, expect breakage on every
 * upgrade, and know that there is no support for it. First-party packages released from this
 * monorepo in lockstep with `sanity` (`@sanity/vision`) are the exception: they ship with a
 * matching `sanity` and are rebuilt whenever an internal changes.
 *
 * This entry is a superset of what the public entries hide: every `@internal` declaration a
 * public entry exports is also exported here, so this is always a working import path. Nothing
 * tagged `@public`, `@beta` or `@alpha` is exported from any internals entry: a name people can
 * rely on lives on `sanity` or its public subpath, and is not exported here as well. The
 * `internal-exports` test in the `@repo/test-dts-exports` workspace enforces both directions.
 *
 * Two subpaths split off what a studio does not need while it boots: `…-1` holds what code that
 * runs before sign-in may import, and `…-2` the internals only lazily loaded code uses (the
 * document stack). What stays here is what the studio shell and code all over a studio use, so
 * that importing this entry does not load forms, diffs or document panes.
 */

// From `sanity`
export {useCanvasNavigate} from '../core/canvas/useCanvasNavigate'
export {useNavigateToCanvasDoc} from '../core/canvas/useNavigateToCanvasDoc'
export {getDocumentIdForCanvasLink} from '../core/canvas/utils/getDocumentIdForCanvasLink'
export {BetaBadge, type BetaBadgeProps} from '../core/components/BetaBadge'
export {CapabilityGate} from '../core/components/CapabilityGate'
export {DashboardLink} from '../core/components/DashboardLink'
export {
  AutoCollapseMenu,
  CollapseMenu,
  type CollapseMenuProps,
} from '../core/components/collapseMenu/CollapseMenu'
export {
  CollapseMenuButton,
  type CollapseMenuButtonProps,
  type CommonProps,
} from '../core/components/collapseMenu/CollapseMenuButton'
export {CommandList} from '../core/components/commandList/CommandList'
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
export {ContextMenuButton} from '../core/components/contextMenuButton/ContextMenuButton'
export {Delay} from '../core/components/Delay'
export {ErrorActions, type ErrorActionsProps} from '../core/components/errorActions/ErrorActions'
export {type ErrorWithId} from '../core/components/errorActions/types'
export {
  serializeError,
  useCopyErrorDetails,
} from '../core/components/errorActions/useCopyErrorDetails'
export {type InsufficientPermissionsMessageProps} from '../core/components/InsufficientPermissionsMessage'
export {LoadingBlock} from '../core/components/loadingBlock/LoadingBlock'
export {PopoverDialog} from '../core/components/popoverDialog/PopoverDialog'
export {PortalBoundaryProvider} from '../core/components/portalBoundary/PortalBoundaryProvider'
export {usePortalBoundary} from '../core/components/portalBoundary/usePortalBoundary'
export {
  type PreviewCardContextValue,
  ReferenceInputPreviewCard,
  usePreviewCard,
} from '../core/components/previewCard/PreviewCard'
export {RelativeTime, type RelativeTimeProps} from '../core/components/RelativeTime'
export {Resizable} from '../core/components/resizer/Resizable'
export {useOnScroll} from '../core/components/scroll/hooks'
export {ScrollContainer, type ScrollContainerProps} from '../core/components/scroll/scrollContainer'
export {type ScrollContextValue, type ScrollEventHandler} from '../core/components/scroll/types'
export {TooltipOfDisabled} from '../core/components/TooltipOfDisabled'
export {
  // oxlint-disable-next-line no-deprecated -- will fix in follow up PR
  ImperativeToast,
  type ToastParams,
} from '../core/components/transitional/ImperativeToast'
export {
  LegacyLayerProvider,
  type ZIndexContextValueKey,
} from '../core/components/transitional/LegacyLayerProvider'
export {type ZIndexContextValue} from '../core/components/zOffsets/types'
export {useZIndex} from '../core/components/zOffsets/useZIndex'
export {ZIndexProvider} from '../core/components/zOffsets/ZIndexProvider'
export {type CookielessCompatibleLoginMethod} from '../core/config/auth/types'
export {useMiddlewareComponents} from '../core/config/components/useMiddlewareComponents'
export {
  ConfigPropertyError,
  type ConfigPropertyErrorOptions,
} from '../core/config/ConfigPropertyError'
export {
  ConfigResolutionError,
  type ConfigResolutionErrorOptions,
} from '../core/config/ConfigResolutionError'
export {initialDocumentFieldActions} from '../core/config/document/fieldActions'
export {documentFieldActionsReducer} from '../core/config/document/fieldActions/reducer'
export {getDocumentVersionType} from '../core/config/document/useConfiguredDocumentActionIds'
export {flattenConfig} from '../core/config/flattenConfig'
export {prepareConfig} from '../core/config/prepareConfig'
export {
  createSourceFromConfig,
  createWorkspaceFromConfig,
  type CreateWorkspaceFromConfigOptions,
} from '../core/config/resolveConfig'
export {resolveSchemaTypes} from '../core/config/resolveSchemaTypes'
export {type NavbarAction} from '../core/config/studio/types'
export {
  type AsyncConfigPropertyReducer,
  type BetaFeatures,
  type ConfigPropertyReducer,
  type DocumentLayoutProps,
  type FormBuilderComponentResolverContext,
  type PreparedConfig,
  type VariantConditionMap,
  type VariantConditions,
  type VariantConditionsContext,
  type VariantConditionValue,
  type VariantTypeConfig,
  type VariantTypeContext,
  type VariantTypesConfig,
  type WorkspaceSummary,
} from '../core/config/types'
export {
  getConfigContextFromSource,
  useConfigContextFromSource,
} from '../core/config/useConfigContextFromSource'
export {isProd} from '../core/environment'
export {isImportError} from '../core/error/isImportError'
export {FeedbackDialog, type FeedbackDialogProps} from '../core/feedback/components/FeedbackDialog'
export {
  StudioFeedbackDialog,
  type StudioFeedbackDialogProps,
} from '../core/feedback/components/StudioFeedbackDialog'
export {useFeedback, type UseFeedbackReturn} from '../core/feedback/hooks/useFeedback'
export {
  useInStudioFeedback,
  type UseInStudioFeedbackReturn,
} from '../core/feedback/hooks/useInStudioFeedback'
export {useStudioFeedbackTags} from '../core/feedback/hooks/useStudioFeedbackTags'
export {type Sentiment} from '../core/feedback/types'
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
} from '../core/field/paths/helpers'
export {type FieldPreviewComponent} from '../core/field/preview/types'
export {
  type ArrayDiff,
  type ArrayItemMetadata,
  type BooleanDiff,
  type ChangeNode,
  type ChangeTitlePath,
  type Diff,
  type DiffComponentOptions,
  type DiffComponentResolver,
  type FieldChangeNode,
  type FieldOperationsAPI,
  type FromToIndex,
  type GroupChangeNode,
  type ItemDiff,
  type NullDiff,
  type NumberDiff,
  type ReferenceDiff,
  type StringDiff,
  type StringDiffSegment,
  type StringSegmentChanged,
  type StringSegmentUnchanged,
  type TypeChangeDiff,
} from '../core/field/types'
export {type FIXME} from '../core/FIXME'
export {useConditionalToast} from '../core/hooks/useConditionalToast'
export {
  connectionState,
  type ConnectionState,
  useConnectionState,
} from '../core/hooks/useConnectionState'
export {type DocumentIdStack, useDocumentIdStack} from '../core/hooks/useDocumentIdStack'
export {useDocumentOperationEvent} from '../core/hooks/useDocumentOperationEvent'
export {
  deriveDocumentSyncState,
  type DocumentSyncState,
  useDocumentSyncState,
} from '../core/hooks/useDocumentSyncState'
export {useFeatureEnabled} from '../core/hooks/useFeatureEnabled'
export {useFilteredReleases} from '../core/hooks/useFilteredReleases'
export {useReconnectingToast} from '../core/hooks/useReconnectingToast'
export {type RelativeTimeOptions} from '../core/hooks/useRelativeTime'
export {useStudioUrl} from '../core/hooks/useStudioUrl'
export {type SyncState} from '../core/hooks/useSyncState'
export {
  type CreatableTargetDocument,
  getCreatableVariantTarget,
  getPairTarget,
  getTargetScopeId,
  getTargetSiblings,
  type TargetDocumentState,
  useTargetDocumentState,
} from '../core/hooks/useTargetDocumentState'
export {type TargetScopeIdOptions, useTargetScopeId} from '../core/hooks/useTargetScopeId'
export {type TimeAgoOpts} from '../core/hooks/useTimeAgo'
export {useVersionRelease} from '../core/hooks/useVersionRelease'
export {LocaleProvider, LocaleProviderBase} from '../core/i18n/components/LocaleProvider'
export {
  // oxlint-disable-next-line no-deprecated -- will fix in follow up PR
  defineLocalesResources,
} from '../core/i18n/helpers'
export {useGetI18nText} from '../core/i18n/hooks/useGetI18nText'
export {type I18nNode, useI18nText} from '../core/i18n/hooks/useI18nText'
export {useLocale} from '../core/i18n/hooks/useLocale'
export {defaultLocale, usEnglishLocale} from '../core/i18n/locales'
export {useDocumentLimitsUpsellContext} from '../core/limits/context/documents/DocumentLimitUpsellProvider'
export {isDocumentLimitError} from '../core/limits/context/documents/isDocumentLimitError'
export {getDefaultVariant} from '../core/perspective/getDefaultVariant'
export {getSelectedVariant} from '../core/perspective/getSelectedVariant'
export {
  isPerspectiveWriteable,
  type PerspectiveNotWriteableReason,
} from '../core/perspective/isPerspectiveWriteable'
export {ReleasesNav} from '../core/perspective/navbar/releases/ReleasesNav'
export {PerspectiveProvider} from '../core/perspective/PerspectiveProvider'
export {type ReleasesNavMenuItemPropsGetter} from '../core/perspective/types'
export {useExcludedPerspective} from '../core/perspective/useExcludedPerspective'
export {useSetPerspective} from '../core/perspective/useSetPerspective'
export {useSetVariant} from '../core/perspective/useSetVariant'
export {
  type FieldPresenceData,
  type Location,
  type Position,
  type PresentUser,
  type Rect,
  type RegionWithIntersectionDetails,
  type ReportedRegionWithRect,
  type Size,
} from '../core/presence/types'
export {PreviewLoader} from '../core/preview/components/PreviewLoader'
export {type SanityDefaultPreviewProps} from '../core/preview/components/SanityDefaultPreview'
export {
  createDocumentPreviewStore,
  type DocumentPreviewStoreOptions,
} from '../core/preview/documentPreviewStore'
export {
  type AvailabilityReason,
  type AvailabilityResponse,
  type Id,
  type ObserveDocumentTypeFromIdFn,
  type Selection,
} from '../core/preview/types'
// oxlint-disable-next-line no-deprecated -- will fix in follow up PR
export {unstable_useObserveDocument} from '../core/preview/useObserveDocument'
export {
  // oxlint-disable-next-line no-deprecated -- will fix in follow up PR
  unstable_useValuePreview,
  useValuePreview,
} from '../core/preview/useValuePreview'
export {getPreviewPaths} from '../core/preview/utils/getPreviewPaths'
export {prepareForPreview} from '../core/preview/utils/prepareForPreview'
export {ReleaseDetailLinkClicked} from '../core/releases/__telemetry__/releases.telemetry'
export {ReleaseTitle} from '../core/releases/components/ReleaseTitle'
export {useFormatRelativeLocalePublishDate} from '../core/releases/hooks/useFormatRelativeLocalePublishDate'
export {useIsReleaseActive} from '../core/releases/hooks/useIsReleaseActive'
export {useVersionOperations} from '../core/releases/hooks/useVersionOperations'
export {sortReleases} from '../core/releases/hooks/utils'
export {RELEASES_INTENT} from '../core/releases/plugin'
export {isReleaseDocument, type VersionInfoDocumentStub} from '../core/releases/store/types'
export {useActiveReleases} from '../core/releases/store/useActiveReleases'
export {useAllReleases} from '../core/releases/store/useAllReleases'
export {useArchivedReleases} from '../core/releases/store/useArchivedReleases'
export {useReleasesIds} from '../core/releases/store/useReleasesIds'
export {LATEST, PUBLISHED} from '../core/releases/util/const'
export {getReleaseDocumentIdFromReleaseId} from '../core/releases/util/getReleaseDocumentIdFromReleaseId'
export {getReleaseTone} from '../core/releases/util/getReleaseTone'
export {isGoingToUnpublish} from '../core/releases/util/isGoingToUnpublish'
export {
  isReleasePerspective,
  RELEASES_STUDIO_CLIENT_OPTIONS,
} from '../core/releases/util/releasesClient'
export {
  formatRelativeLocalePublishDate,
  isDraftPerspective,
  isPublishedPerspective,
  isReleaseScheduledOrScheduling,
} from '../core/releases/util/util'
export {useReleasesToolAvailable} from '../core/schedules/hooks/useReleasesToolAvailable'
export {getSchemaTypeTitle} from '../core/schema/helpers'
export {compileFieldPath} from '../core/search/common/compileFieldPath'
export {getSearchableTypes} from '../core/search/common/getSearchableTypes'
export {
  // oxlint-disable-next-line no-deprecated -- will fix in follow up PR
  isPerspectiveRaw,
} from '../core/search/common/isPerspectiveRaw'
export {
  type PartialIndexFieldPaths,
  type SearchFactoryOptions,
  type SearchOptions,
  type SearchSort,
  type SearchTerms,
} from '../core/search/common/types'
export {createSearch} from '../core/search/search'
export {
  defineSearchMachine,
  type SearchMachineContext,
  type SearchMachineEmitted,
  type SearchMachineEvent,
  type SearchMachineInput,
} from '../core/search/searchMachine'
export {
  type SearchMachineState,
  useSearchMachine,
  type UseSearchMachineOptions,
} from '../core/search/useSearchMachine'
export {
  SingleDocReleaseProvider,
  useSingleDocRelease,
} from '../core/singleDocRelease/context/SingleDocReleaseProvider'
export {usePauseToEditScheduledDraft} from '../core/singleDocRelease/hooks/usePauseToEditScheduledDraft'
export {useScheduledDraftDocument} from '../core/singleDocRelease/hooks/useScheduledDraftDocument'
export {useScheduledDraftsEnabled} from '../core/singleDocRelease/hooks/useScheduledDraftsEnabled'
export {isAgentBundleName} from '../core/store/agent/createAgentBundlesStore'
export {
  type AgentVersionDisplay,
  useAgentVersionDisplay,
} from '../core/store/agent/useAgentVersionDisplay'
export {type RequestFailureDiagnostics} from '../core/studio/requestErrors/diagnoseRequestFailure'
export {
  createMockAuthStore,
  type MockAuthStoreOptions,
} from '../core/store/auth/mock/createMockAuthStore'
export {
  type LegacyCallbackResult,
  type HandleCallbackResult,
  type OAuthCallbackResult,
} from '../core/store/auth/types'
export {isCookielessCompatibleLoginMethod} from '../core/store/auth/legacy/asserters'
export {isAuthStore} from '../core/store/auth/utils/asserters'
export {
  type ConnectedStatus,
  CONNECTING,
  type ConnectingStatus,
  type ConnectionStatusStore,
  type ConnectionStatusStoreOptions,
  createConnectionStatusStore,
  type ErrorStatus,
  onRetry,
  type RetryingStatus,
} from '../core/store/connection-status/connection-status-store'
export {
  useComlinkStore,
  useConnectionStatusStore,
  // oxlint-disable-next-line no-deprecated -- the key-value store stays exported until the next major
  useKeyValueStore,
  useRenderingContextStore,
} from '../core/store/datastores'
export {
  type BufferedDocumentWrapper,
  createBufferedDocument,
} from '../core/store/document/buffered-doc/createBufferedDocument'
export {
  type CommitRequest,
  createObservableBufferedDocument,
} from '../core/store/document/buffered-doc/createObservableBufferedDocument'
export {type CommitFunction} from '../core/store/document/buffered-doc/types'
export {checkoutPair, type CommitError} from '../core/store/document/document-pair/checkoutPair'
export {editState} from '../core/store/document/document-pair/editState'
export {emitOperation, operationEvents} from '../core/store/document/document-pair/operationEvents'
export {
  type OperationArgs,
  type OperationImpl,
  type OperationsAPI,
} from '../core/store/document/document-pair/operations/types'
export {remoteSnapshots} from '../core/store/document/document-pair/remoteSnapshots'
export {
  type DocumentVersionSnapshots,
  snapshotPair,
} from '../core/store/document/document-pair/snapshotPair'
export {validation} from '../core/store/document/document-pair/validation'
export {createDocumentStore, type DocumentStoreOptions} from '../core/store/document/document-store'
export {
  type DocumentPairLoadedEvent,
  type DocumentRebaseTelemetryEvent,
  type DocumentStoreExtraOptions,
  getPairListener,
  type InitialSnapshotEvent,
  type LatencyReportEvent,
  type ListenerEvent,
  type MutationPerformanceEvent,
} from '../core/store/document/getPairListener'
export {
  type DocumentTypeResolveState,
  useDocumentType,
} from '../core/store/document/hooks/useDocumentType'
export {getInitialValueStream} from '../core/store/document/initialValue/initialValue'
export {type InitialValueState} from '../core/store/document/initialValue/types'
export {isNewDocument} from '../core/store/document/isNewDocument'
export {listenQuery} from '../core/store/document/listenQuery'
export {selectUpstreamVersion} from '../core/store/document/selectUpstreamVersion'
export {
  type DocumentPairTarget,
  type IdPair,
  type MutationEvent,
  type PendingMutationsEvent,
} from '../core/store/document/types'
export {
  useInitialValue,
  useInitialValueResolverContext,
} from '../core/store/document/useInitialValue'
export {EventsProvider, useEvents} from '../core/store/events/EventsProvider'
export {type DocumentVersionEventType, type EventsStore} from '../core/store/events/types'
export {useEventsStore} from '../core/store/events/useEventsStore'
export {
  type DocumentPairPermissionsOptions,
  type DocumentPermission,
  useDocumentPairPermissionsFromHookFactory,
} from '../core/store/grants/documentPairPermissions'
export {
  type DocumentValuePermissionsOptions,
  getDocumentValuePermissions,
  useDocumentValuePermissions,
} from '../core/store/grants/documentValuePermissions'
export {
  createGrantsStore,
  grantsPermissionOn,
  type GrantsStoreOptions,
} from '../core/store/grants/grantsStore'
export {
  getTemplatePermissions,
  type TemplatePermissionsOptions,
  type TemplatePermissionsResult,
  useTemplatePermissions,
  useTemplatePermissionsFromHookFactory,
} from '../core/store/grants/templatePermissions'
export {type EvaluationParams, type Grant} from '../core/store/grants/types'
export {
  createHistoryStore,
  type HistoryStoreOptions,
  removeMissingReferences,
} from '../core/store/history/createHistoryStore'
// oxlint-disable-next-line no-deprecated -- the key-value store stays exported until the next major
export {createKeyValueStore} from '../core/store/key-value/keyValueStore'
// oxlint-disable-next-line no-deprecated -- the key-value store stays exported until the next major
export {type KeyValueStore, type KeyValueStoreValue} from '../core/store/key-value/types'
export {
  LISTENER_PAUSE_GRACE_PERIOD,
  type ListenerGate,
  listenerGate,
  pauseWhileDocumentHidden,
  type PauseWhileDocumentHiddenOptions,
} from '../core/store/listenerGate/listenerGate'
export {
  useStudioPreference,
  useStudioPreferenceList,
} from '../core/store/preferences/useStudioPreference'
export {createPresenceStore, getSessionId} from '../core/store/presence/presence-store'
export {
  type DocumentPresence,
  type GlobalPresence,
  type PresenceLocation,
  type Session,
  type Status,
  type UserSessionPair,
} from '../core/store/presence/types'
export {useGlobalPresence} from '../core/store/presence/useGlobalPresence'
export {createProjectStore, getProjectGrants} from '../core/store/project/projectStore'
export {useProject} from '../core/store/project/useProject'
export {useProjectDatasets} from '../core/store/project/useProjectDatasets'
export {type StoreRequestErrorHandler} from '../core/store/requestErrorHandler'
export {
  type ResourceCache,
  ResourceCacheProvider,
  type ResourceCacheProviderProps,
  useResourceCache,
} from '../core/store/ResourceCacheProvider'
export {useUser} from '../core/store/user/hooks'
export {createUserStore, type UserStoreOptions} from '../core/store/user/userStore'
export {
  ActiveWorkspaceMatcher,
  type ActiveWorkspaceMatcherProps,
} from '../core/studio/activeWorkspaceMatcher/ActiveWorkspaceMatcher'
export {type ActiveWorkspaceMatcherContextValue} from '../core/studio/activeWorkspaceMatcher/ActiveWorkspaceMatcherContext'
export {
  matchWorkspace,
  type MatchWorkspaceOptions,
  type MatchWorkspaceResult,
} from '../core/studio/activeWorkspaceMatcher/matchWorkspace'
export {
  ColorSchemeCustomProvider,
  ColorSchemeLocalStorageProvider,
  ColorSchemeProvider,
  type ColorSchemeProviderProps,
  // oxlint-disable-next-line no-deprecated -- will fix in follow up PR
  useColorScheme,
  useColorSchemeInternalValue,
  useColorSchemeOptions,
} from '../core/studio/colorScheme'
export {
  DiagnosticsReport,
  type DiagnosticsReportProps,
} from '../core/studio/components/navbar/resources/DiagnosticsReport'
export {Filters} from '../core/studio/components/navbar/search/components/filters/Filters'
export {SearchHeader} from '../core/studio/components/navbar/search/components/SearchHeader'
export {
  SearchPopover,
  type SearchPopoverProps,
} from '../core/studio/components/navbar/search/components/SearchPopover'
export {SearchResultItemPreview} from '../core/studio/components/navbar/search/components/searchResults/item/SearchResultItemPreview'
export {type SearchContextValue} from '../core/studio/components/navbar/search/contexts/search/SearchContext'
export {SearchProvider} from '../core/studio/components/navbar/search/contexts/search/SearchProvider'
export {useSearchState} from '../core/studio/components/navbar/search/contexts/search/useSearchState'
export {operatorDefinitions} from '../core/studio/components/navbar/search/definitions/operators/defaultOperators'
export {
  type PartialIndexSettings,
  type SearchPartialIndexSettings,
  // oxlint-disable-next-line no-deprecated -- only the overload without field paths is deprecated
  useSearchMaxFieldDepth,
} from '../core/studio/components/navbar/search/hooks/useSearchMaxFieldDepth'
export {SearchButton} from '../core/studio/components/navbar/search/SearchButton'
export {SearchDialog} from '../core/studio/components/navbar/search/SearchDialog'
export {CONTENT_RELEASES_TIME_ZONE_SCOPE} from '../core/studio/constants'
export {type StudioDiagnostics} from '../core/studio/diagnostics/gatherStudioDiagnostics'
export {parseStudioDiagnostics} from '../core/studio/diagnostics/parseStudioDiagnostics'
export {StudioFeedbackProvider} from '../core/studio/feedback/StudioFeedbackProvider'
export {LiveManifestRegisterProvider} from '../core/studio/manifest/LiveManifestRegisterProvider'
export {uploadSchema} from '../core/studio/manifest/uploadSchema'
export {
  classifyConfigError,
  classifyRequestError,
  type ConfigErrorClassification,
  isClientRequestError,
  isNetworkError,
  parseRetryAfter,
  type RequestErrorClassification,
} from '../core/studio/requestErrors/classify'
export {
  createRequestErrorChannel,
  passthroughErrorHandler,
} from '../core/studio/requestErrors/createRequestErrorChannel'
export {
  RequestErrorDialog,
  useRetryCountdown,
} from '../core/studio/requestErrors/RequestErrorDialog'
export {type RequestErrorChannel, type RequestErrorClaim} from '../core/studio/requestErrors/types'
export {
  SourceProvider,
  type SourceProviderProps,
  // oxlint-disable-next-line no-deprecated -- will fix in follow up PR
  useSource,
} from '../core/studio/source'
export {StudioAnnouncementsCard} from '../core/studio/studioAnnouncements/StudioAnnouncementsCard'
export {StudioAnnouncementsDialog} from '../core/studio/studioAnnouncements/StudioAnnouncementsDialog'
export {
  isValidAnnouncementAudience,
  isValidAnnouncementRole,
} from '../core/studio/studioAnnouncements/utils'
export {type NavbarContextValue} from '../core/studio/StudioLayout'
export {StudioLayoutComponent} from '../core/studio/StudioLayoutComponent'
export {
  recordStructurePaneKind,
  recordStructureTool,
  type StructurePaneKind,
} from '../core/studio/telemetry/paneKindRegistry'
export {useTelemetryConsent} from '../core/studio/telemetry/useTelemetryConsent'
export {
  UpsellDialogDismissed,
  UpsellDialogLearnMoreCtaClicked,
  UpsellDialogUpgradeCtaClicked,
  UpsellDialogViewed,
  type UpsellDialogViewedInfo,
} from '../core/studio/upsell/__telemetry__/upsell.telemetry'
export {type UpsellDataResult} from '../core/studio/upsell/types'
export {UpsellDialog, type UpsellDialogProps} from '../core/studio/upsell/UpsellDialog'
export {
  type InterpolationProp,
  UpsellDescriptionSerializer,
} from '../core/studio/upsell/upsellDescriptionSerializer/UpsellDescriptionSerializer'
export {WorkspaceProvider, type WorkspaceProviderProps} from '../core/studio/workspace'
export {ErrorMessage, type ErrorMessageProps} from '../core/studio/workspaceLoader/ErrorMessage'
export {useWorkspaceLoader, WorkspaceLoader} from '../core/studio/workspaceLoader/WorkspaceLoader'
export {ConfigErrorGate} from '../core/studio/workspaces/ConfigErrorGate'
export {CorsOriginErrorScreen} from '../core/studio/workspaces/CorsOriginErrorScreen'
export {
  getNamelessWorkspaceIdentifier,
  getWorkspaceIdentifier,
} from '../core/studio/workspaces/helpers'
export {type WorkspaceLike} from '../core/studio/workspaces/types'
export {
  evaluateWorkspaceHidden,
  useVisibleWorkspaces,
} from '../core/studio/workspaces/useVisibleWorkspaces'
export {useWorkspaces} from '../core/studio/workspaces/useWorkspaces'
export {
  validateBasePaths,
  validateNames,
  type ValidateWorkspaceOptions,
  validateWorkspaces,
} from '../core/studio/workspaces/validateWorkspaces'
export {
  type VisibleWorkspacesContextValue,
  VisibleWorkspacesProvider,
} from '../core/studio/workspaces/VisibleWorkspacesProvider'
export {type WorkspacesContextValue} from '../core/studio/workspaces/WorkspacesContext'
export {
  type CorsCheckResult,
  type CorsProbeOutcome,
  WorkspacesProvider,
  type WorkspacesProviderProps,
} from '../core/studio/workspaces/WorkspacesProvider'
export {
  defaultTemplateForType,
  defaultTemplatesForSchema,
  prepareTemplates,
} from '../core/templates/prepare'
export {
  DEFAULT_MAX_RECURSION_DEPTH,
  isBuilder,
  RESOLVE_INITIAL_VALUE_TIMEOUT_MS,
  resolveInitialObjectValue,
  resolveInitialValue,
  resolveInitialValueForType,
  type Serializeable,
} from '../core/templates/resolve'
export {
  // oxlint-disable-next-line no-deprecated -- will fix in follow up PR
  defaultTheme,
} from '../core/theme'
export {useUserColor} from '../core/user-color/hooks'
export {createUserColorManager, type UserColorManagerOptions} from '../core/user-color/manager'
export {
  UserColorManagerProvider,
  type UserColorManagerProviderProps,
} from '../core/user-color/provider'
export {
  type HexColor,
  type UserColor,
  type UserColorHue,
  type UserColorManager,
  type UserId,
} from '../core/user-color/types'
export {getApiErrorCode, isInvalidSessionError, isUnauthorizedError} from '../core/util/apiErrors'
export {catchWithCount} from '../core/util/catchWithCount'
export {type LoadingTuple, type ReactHook} from '../core/util/createHookFromObservableFactory'
export {
  type CollatedHit,
  createDraftFrom,
  createPublishedFrom,
  getIdPair,
  idMatchesPerspective,
  isDraft,
  isSystemBundle,
  isSystemBundleName,
  newDraftFrom,
  removeDupes,
} from '../core/util/draftUtils'
export {EMPTY_ARRAY, EMPTY_OBJECT} from '../core/util/empty'
export {formatRelativeLocale} from '../core/util/formatRelativeLocale'
export {getDocumentVersionVariantId} from '../core/util/getDocumentVersionVariant'
export {getErrorMessage} from '../core/util/getErrorMessage'
export {getTargetDocument, getVariantPublishedSibling} from '../core/util/getTargetDocument'
export {globalScope} from '../core/util/globalScope'
export {isArray} from '../core/util/isArray'
export {isNonNullable} from '../core/util/isNonNullable'
export {isString} from '../core/util/isString'
export {isTruthy} from '../core/util/isTruthy'
export {measureFirstEmission, measureFirstMatch} from '../core/util/measureFirstEmission'
export {type PartialExcept} from '../core/util/PartialExcept'
export {retryTransientFetch} from '../core/util/fetchErrors'
export {reconnectListener, type ReconnectListenerOptions} from '../core/util/reconnectListener'
export {
  type CardinalityOneRelease,
  isCardinalityOnePerspective,
  isCardinalityOneRelease,
  isPausedCardinalityOneRelease,
} from '../core/util/releaseUtils'
export {createSWR} from '../core/util/rxSwr'
export {
  _isCustomDocumentTypeDefinition,
  _isSanityDocumentTypeDefinition,
  _isType,
} from '../core/util/schemaUtils'
export {escapeField, fieldNeedsEscape, joinPath} from '../core/util/searchUtils'
export {supportsTouch} from '../core/util/supportsTouch'
export {uncaughtErrorHandler} from '../core/util/uncaughtErrorHandler'
export {sliceString} from '../core/util/unicodeString'
export {
  asLoadable,
  type ErrorState,
  type LoadableState,
  type LoadedState,
  type LoadingState,
  useLoadable,
} from '../core/util/useLoadable'
export {useShallowUnique} from '../core/util/useShallowUnique'
export {useThrottledCallback} from '../core/util/useThrottledCallback'
export {
  // oxlint-disable-next-line no-deprecated -- will fix in follow up PR
  useUnique,
} from '../core/util/useUnique'
export {
  type StructureNodeIdValidationResult,
  validateStructureNodeId,
} from '../core/util/validateStructureNodeId'
export {isDocumentInSelectedVariant} from '../core/variants/documents/isDocumentInSelectedVariant'
export {useCreatableVariantInitialValue} from '../core/variants/hooks/useCreatableVariantInitialValue'
export {useVariantDocumentOperations} from '../core/variants/hooks/useVariantDocumentOperations'
export {VARIANTS_STUDIO_CLIENT_OPTIONS} from '../core/variants/store/constants'
export {useAllVariants} from '../core/variants/store/useAllVariants'
export {
  filterVariantsForSearch,
  getVariantTitle,
  isDefaultVariant,
} from '../core/variants/tool/util'
export {encodeVariantLinkParam} from '../core/variants/util/variantSelection'
export {DEFAULT_VARIANT_TYPE_KEY, getVariantType} from '../core/variants/util/variantType'
export {isVariantId} from '../core/variants/types'

export {Rule as ConcreteRuleClass} from '@sanity/validation/_internal'

// From `sanity/structure`
// Retagged public in this PR, kept here as well. `sanity@6.17.0` through 6.20.0 shipped these on
// this entry and told consumers to migrate to it, so removing them one minor later would break
// exactly the people who followed that advice. A re-export costs nothing at runtime, so this
// entry is a superset: every `@internal` export of a public entry, plus the names that have since
// become public API. The guard test asserts the superset direction only.
export {DEFAULT_STUDIO_CLIENT_OPTIONS} from '../core/studioClient'
export {type DiffComponent} from '../core/field/types'
export {type DiffProps} from '../core/field/types'
export {InsufficientPermissionsMessage} from '../core/components/InsufficientPermissionsMessage'
export {type ListenQueryParams} from '../core/store/document/listenQuery'
export {type ObjectDiff} from '../core/field/types'
export {Preview} from '../core/preview/components/Preview'
export {PreviewCard} from '../core/components/previewCard/PreviewCard'
export {SanityDefaultPreview} from '../core/preview/components/SanityDefaultPreview'
export {collate} from '../core/util/draftUtils'
export {createHookFromObservableFactory} from '../core/util/createHookFromObservableFactory'
export {getPreviewStateObservable} from '../core/preview/utils/getPreviewStateObservable'
export {getPreviewValueWithFallback} from '../core/preview/utils/getPreviewValueWithFallback'
export {getReleaseIdFromReleaseDocumentId} from '../core/releases/util/getReleaseIdFromReleaseDocumentId'
export {isDev} from '../core/environment'
export {isRecord} from '../core/util/isRecord'
export {pathToString} from '../core/field/paths/helpers'
export {pathsAreEqual} from '../core/field/paths/helpers'
export {stringToPath} from '../core/field/paths/helpers'
export {truncateString} from '../core/util/unicodeString'
export {useActiveWorkspace} from '../core/studio/activeWorkspaceMatcher/useActiveWorkspace'
export {useDocumentOperation} from '../core/hooks/useDocumentOperation'
export {useDocumentPairPermissions} from '../core/store/grants/documentPairPermissions'
export {useDocumentPresence} from '../core/store/presence/useDocumentPresence'
export {useDocumentValues} from '../core/store/document/hooks/useDocumentValues'
export {useEditState} from '../core/hooks/useEditState'
export {useRelativeTime} from '../core/hooks/useRelativeTime'
export {useResolveInitialValueForType} from '../core/store/document/useResolveInitialValueForType'
export {useSyncState} from '../core/hooks/useSyncState'
// oxlint-disable-next-line no-deprecated -- deprecated API stays available on the internals entry until it is removed
export {useTimeAgo} from '../core/hooks/useTimeAgo'
export {type TimeZoneScope, useTimeZone} from '../core/hooks/useTimeZone'
export {NO_UPSELL_DATA, type UpsellTelemetryLogs, useUpsellData} from '../core/hooks/useUpsellData'
export {useUnstableObserveDocument} from '../core/preview/useObserveDocument'
export {useUserColorManager} from '../core/user-color/hooks'
// oxlint-disable-next-line no-deprecated -- only the boolean overload is deprecated
export {useValidationStatus} from '../core/hooks/useValidationStatus'
// SAPP-5036: moved off the public `sanity` root entry
export {
  DEFAULT_ANNOTATIONS,
  DEFAULT_BLOCK_STYLES,
  DEFAULT_DECORATORS,
  DEFAULT_LIST_TYPES,
} from '@sanity/schema'
export {DRAFTS_FOLDER} from '../core/util/draftUtils'
export {MEDIA_LIBRARY_ASSET_ASPECT_TYPE_NAME} from '@sanity/types'
export {useDocumentVersionTitle} from '../core/hooks/useDocumentVersionTitle'
export {useWorkspaceSchemaId} from '../core/hooks/useWorkspaceSchemaId'
export {ReleaseAvatar, ReleaseAvatarIcon} from '../core/releases/components/ReleaseAvatar'
// oxlint-disable-next-line no-deprecated -- will fix in follow up PR
export {useDocumentVersionInfo} from '../core/releases/store/useDocumentVersionInfo'
export {getDocumentPairPermissions} from '../core/store/grants/documentPairPermissions'
export {useColorSchemeSetValue, useColorSchemeValue} from '../core/studio/colorScheme'
export {isTimeoutError} from '../core/studio/requestErrors/classify'
export {
  VERSION_FOLDER,
  getDraftId,
  getPublishedId,
  getVersionFromId,
  getVersionId,
  isDraftId,
  isPublishedId,
  isVersionId,
} from '../core/util/draftUtils'
export {getProviderTitle} from '@sanity/access-ui'
export {
  isCreateIfNotExistsMutation,
  isCreateMutation,
  isCreateOrReplaceMutation,
  isCreateSquashedMutation,
  isDeleteMutation,
  isIndexSegment,
  isIndexTuple,
  isKeySegment,
  isKeyedObject,
  isPatchMutation,
  isSearchStrategy,
  isTitledListValue,
  isValidationError,
  isValidationErrorMarker,
  isValidationInfo,
  isValidationInfoMarker,
  isValidationWarning,
  isValidationWarningMarker,
  searchStrategies,
  typed,
} from '@sanity/types'
