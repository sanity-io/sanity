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
export {CommandList} from '../core/components/commandList/CommandList'
export {ContextMenuButton} from '../core/components/contextMenuButton/ContextMenuButton'
export {type InsufficientPermissionsMessageProps} from '../core/components/InsufficientPermissionsMessage'
export {LoadingBlock} from '../core/components/loadingBlock/LoadingBlock'
export {useZIndex} from '../core/components/zOffsets/useZIndex'
export {type NavbarAction} from '../core/config/studio/types'
export {type DocumentLayoutProps, type WorkspaceSummary} from '../core/config/types'
export {findIndex, getValueAtPath} from '../core/field/paths/helpers'
export {type Diff} from '../core/field/types'
export {useConnectionState} from '../core/hooks/useConnectionState'
export {getTargetSiblings} from '../core/hooks/useTargetDocumentState'
export {
  // oxlint-disable-next-line no-deprecated -- will fix in follow up PR
  defineLocalesResources,
} from '../core/i18n/helpers'
export {defaultLocale} from '../core/i18n/locales'
export {getDefaultVariant} from '../core/perspective/getDefaultVariant'
export {PerspectiveProvider} from '../core/perspective/PerspectiveProvider'
export {useSetPerspective} from '../core/perspective/useSetPerspective'
export {type Id} from '../core/preview/types'
export {useValuePreview} from '../core/preview/useValuePreview'
export {sortReleases} from '../core/releases/hooks/utils'
export {useActiveReleases} from '../core/releases/store/useActiveReleases'
export {RELEASES_STUDIO_CLIENT_OPTIONS} from '../core/releases/util/releasesClient'
export {createSearch} from '../core/search/search'
export {useScheduledDraftsEnabled} from '../core/singleDocRelease/hooks/useScheduledDraftsEnabled'
export {
  type ConnectedStatus,
  type ConnectingStatus,
  type ErrorStatus,
  type RetryingStatus,
} from '../core/store/connection-status/connection-status-store'
export {
  // oxlint-disable-next-line no-deprecated -- the key-value store stays exported until the next major
  useKeyValueStore,
} from '../core/store/datastores'
export {checkoutPair} from '../core/store/document/document-pair/checkoutPair'
export {operationEvents} from '../core/store/document/document-pair/operationEvents'
export {validation} from '../core/store/document/document-pair/validation'
export {type MutationEvent} from '../core/store/document/types'
export {useInitialValueResolverContext} from '../core/store/document/useInitialValue'
export {type EventsStore} from '../core/store/events/types'
export {useEventsStore} from '../core/store/events/useEventsStore'
export {useTemplatePermissions} from '../core/store/grants/templatePermissions'
export {useStudioPreferenceList} from '../core/store/preferences/useStudioPreference'
export {type DocumentPresence, type PresenceLocation} from '../core/store/presence/types'
export {ColorSchemeProvider} from '../core/studio/colorScheme'
export {DiagnosticsReport} from '../core/studio/components/navbar/resources/DiagnosticsReport'
export {type StudioDiagnostics} from '../core/studio/diagnostics/gatherStudioDiagnostics'
export {parseStudioDiagnostics} from '../core/studio/diagnostics/parseStudioDiagnostics'
export {type UpsellDialogViewedInfo} from '../core/studio/upsell/__telemetry__/upsell.telemetry'
export {type UpsellDataResult} from '../core/studio/upsell/types'
export {UpsellDialog, type UpsellDialogProps} from '../core/studio/upsell/UpsellDialog'
export {
  type InterpolationProp,
  UpsellDescriptionSerializer,
} from '../core/studio/upsell/upsellDescriptionSerializer/UpsellDescriptionSerializer'
export {CorsOriginErrorScreen} from '../core/studio/workspaces/CorsOriginErrorScreen'
export {useWorkspaces} from '../core/studio/workspaces/useWorkspaces'
export {resolveInitialValue, resolveInitialValueForType} from '../core/templates/resolve'
export {type CollatedHit, getIdPair} from '../core/util/draftUtils'
export {getTargetDocument} from '../core/util/getTargetDocument'
export {isArray} from '../core/util/isArray'
export {isCardinalityOneRelease} from '../core/util/releaseUtils'
export {useLoadable} from '../core/util/useLoadable'
export {useVariantDocumentOperations} from '../core/variants/hooks/useVariantDocumentOperations'
export {VARIANTS_STUDIO_CLIENT_OPTIONS} from '../core/variants/store/constants'
export {getVariantTitle} from '../core/variants/tool/util'

// From `sanity/structure`
// Retagged public in this PR, kept here as well. `sanity@6.17.0` through 6.20.0 shipped these on
// this entry and told consumers to migrate to it, so removing them one minor later would break
// exactly the people who followed that advice. A re-export costs nothing at runtime, so this
// entry is a superset: every `@internal` export of a public entry, plus the names that have since
// become public API. The guard test asserts the superset direction only.
export {DEFAULT_STUDIO_CLIENT_OPTIONS} from '../core/studioClient'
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
export {useWorkspaceSchemaId} from '../core/hooks/useWorkspaceSchemaId'
export {ReleaseAvatarIcon} from '../core/releases/components/ReleaseAvatar'
// oxlint-disable-next-line no-deprecated -- will fix in follow up PR
export {useDocumentVersionInfo} from '../core/releases/store/useDocumentVersionInfo'
export {useColorSchemeValue} from '../core/studio/colorScheme'
export {
  getDraftId,
  getPublishedId,
  getVersionFromId,
  getVersionId,
  isDraftId,
  isPublishedId,
  isVersionId,
} from '../core/util/draftUtils'
export {isKeySegment, typed} from '@sanity/types'
