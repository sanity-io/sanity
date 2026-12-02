/**
 * Private internals of `sanity` that do not follow semver, and that the studio itself needs to
 * render its login screen and its first page (`/404`, or a studio with no tools configured).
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
 * This entry only holds internals that the code rendering the login screen or the first page
 * already loads, so importing it costs a studio nothing extra before sign-in. It is the only
 * internals entry that code running before sign-in (a studio config, and every module it imports)
 * may import; the `first-load` test in the `@repo/test-exports` workspace checks that. Everything
 * else lives on `…/lazy`, `…/structure`, `…/router` or `…/cli`. Nothing tagged `@public`,
 * `@beta` or `@alpha` is exported from any internals entry.
 */

export {isKeySegment} from '@sanity/types'
export {ContextMenuButton} from '../core/components/contextMenuButton/ContextMenuButton'
export {
  InsufficientPermissionsMessage,
  type InsufficientPermissionsMessageProps,
} from '../core/components/InsufficientPermissionsMessage'
export {LoadingBlock} from '../core/components/loadingBlock/LoadingBlock'
export {TextWithTone} from '../core/components/textWithTone/TextWithTone'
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
export {getDefaultVariant} from '../core/perspective/getDefaultVariant'
export {PerspectiveProvider} from '../core/perspective/PerspectiveProvider'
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
  type CollatedHit,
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
