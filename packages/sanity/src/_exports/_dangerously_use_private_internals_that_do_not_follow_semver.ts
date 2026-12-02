/**
 * Private internals of `sanity` that do not follow semver.
 *
 * Everything exported from this entry is an implementation detail of Sanity Studio. Every export
 * can change or disappear in any release, including patch releases, without notice, without a
 * deprecation period and without being mentioned in the changelog.
 *
 * If you import from this entry anyway: pin an exact `sanity` version, expect breakage on every
 * upgrade, and know that there is no support for it.
 *
 * This entry only holds internals that the code rendering the login screen and the first tool page
 * uses as well, so importing it costs a studio nothing extra on first load. Internals needed by
 * `sanity/structure` and `sanity/router` live on the `/structure` and `/router` subpaths, the CLI's
 * on `/cli`, and everything else on `/lazy`. Studio v7 exports every name from the same path, so one
 * plugin version can import it on v6 and v7.
 */

export {
  InsufficientPermissionsMessage,
  type InsufficientPermissionsMessageProps,
} from '../core/components/InsufficientPermissionsMessage'
export {ContextMenuButton} from '../core/components/contextMenuButton/ContextMenuButton'
export {LoadingBlock} from '../core/components/loadingBlock/LoadingBlock'
export {TextWithTone} from '../core/components/textWithTone/TextWithTone'
export {type VariantMetadataConfig} from '../core/config/types'
export {isDev} from '../core/environment'
export {isImportError} from '../core/error/isImportError'
export {useRelativeTime} from '../core/hooks/useRelativeTime'
export {type TimeZoneScope, useTimeZone} from '../core/hooks/useTimeZone'
export {NO_UPSELL_DATA, type UpsellTelemetryLogs, useUpsellData} from '../core/hooks/useUpsellData'
export {
  // oxlint-disable-next-line no-deprecated -- will fix in follow up PR
  defineLocalesResources,
} from '../core/i18n/helpers'
export {defaultLocale} from '../core/i18n/locales'
export {PerspectiveProvider} from '../core/perspective/PerspectiveProvider'
export {getDefaultVariant} from '../core/perspective/getDefaultVariant'
export {useSetPerspective} from '../core/perspective/useSetPerspective'
export {ReleaseAvatarIcon} from '../core/releases/components/ReleaseAvatar'
export {sortReleases} from '../core/releases/hooks/utils'
export {useActiveReleases} from '../core/releases/store/useActiveReleases'
export {getReleaseIdFromReleaseDocumentId} from '../core/releases/util/getReleaseIdFromReleaseDocumentId'
export {RELEASES_STUDIO_CLIENT_OPTIONS} from '../core/releases/util/releasesClient'
export {createSearch} from '../core/search/search'
export {useScheduledDraftsEnabled} from '../core/singleDocRelease/hooks/useScheduledDraftsEnabled'
export {
  type ConnectedStatus,
  type ConnectingStatus,
  type ErrorStatus,
  type RetryingStatus,
} from '../core/store/connection-status/connection-status-store'
export {checkoutPair} from '../core/store/document/document-pair/checkoutPair'
export {operationEvents} from '../core/store/document/document-pair/operationEvents'
export {validation} from '../core/store/document/document-pair/validation'
export {useInitialValueResolverContext} from '../core/store/document/useInitialValue'
export {useTemplatePermissions} from '../core/store/grants/templatePermissions'
export {
  useStudioPreference,
  useStudioPreferenceList,
} from '../core/store/preferences/useStudioPreference'
export {useActiveWorkspace} from '../core/studio/activeWorkspaceMatcher/useActiveWorkspace'
export {ColorSchemeProvider} from '../core/studio/colorScheme'
export {
  recordStructurePaneKind,
  recordStructureTool,
  type StructurePaneKind,
} from '../core/studio/telemetry/paneKindRegistry'
export {type UpsellDialogViewedInfo} from '../core/studio/upsell/__telemetry__/upsell.telemetry'
export {CorsOriginErrorScreen} from '../core/studio/workspaces/CorsOriginErrorScreen'
export {useWorkspaces} from '../core/studio/workspaces/useWorkspaces'
export {DEFAULT_STUDIO_CLIENT_OPTIONS} from '../core/studioClient'
export {resolveInitialValue, resolveInitialValueForType} from '../core/templates/resolve'
export {useUserColorManager} from '../core/user-color/hooks'
export {createHookFromObservableFactory} from '../core/util/createHookFromObservableFactory'
export {
  collate,
  getDraftId,
  getIdPair,
  getPublishedId,
  getVersionFromId,
  getVersionId,
  isDraftId,
  isPublishedId,
  isVersionId,
} from '../core/util/draftUtils'
export {isRecord} from '../core/util/isRecord'
export {isCardinalityOneRelease} from '../core/util/releaseUtils'
export {truncateString} from '../core/util/unicodeString'
export {VARIANTS_STUDIO_CLIENT_OPTIONS} from '../core/variants/store/constants'
export {getVariantTitle} from '../core/variants/tool/util'
export {isKeySegment} from '@sanity/types'
