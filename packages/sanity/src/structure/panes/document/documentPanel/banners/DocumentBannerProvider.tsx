import {type ReactNode} from 'react'
import {DocumentBannerContext} from 'sanity/_singletons'

import {
  type DocumentBannerDescription,
  type DocumentBannerId,
  type ShownDocumentBanner,
} from '../../../../../document-editor/banners/types'
import {useArchivedReleaseDocumentBanner} from './ArchivedReleaseDocumentBanner'
import {useCanvasLinkedBanner} from './CanvasLinkedBanner'
import {useChooseNewDocumentDestinationBanner} from './ChooseNewDocumentDestinationBanner'
import {useArchivedSelectedReleaseBanner, useDeletedDocumentBanner} from './DeletedDocumentBanners'
import {useDeprecatedDocumentTypeBanner} from './DeprecatedDocumentTypeBanner'
import {useDocumentNotInReleaseBanner} from './DocumentNotInReleaseBanner'
import {useDocumentNotInVariantBanner} from './DocumentNotInVariantBanner'
import {useInsufficientPermissionBanner} from './InsufficientPermissionBanner'
import {useObsoleteDraftBanner} from './ObsoleteDraftBanner'
import {useOpenReleaseToEditBanner} from './OpenReleaseToEditBanner'
import {usePausedScheduledDraftBanner} from './PausedScheduledDraftBanner'
import {useRevisionNotFoundBanner} from './RevisionNotFoundBanner'
import {useScheduledDraftOverrideBanner} from './ScheduledDraftOverrideBanner'
import {useScheduledReleaseBanner} from './ScheduledReleaseBanner'
import {useSeeDraftBanner} from './SeeDraftBanner'
import {useUnpublishedDocumentBanner} from './UnpublishedDocumentBanner'
import {useVariantDefinitionNotFoundBanner} from './VariantDefinitionNotFoundBanner'

/** The first banner that applies, in the order the banners are listed, with its id. */
function getShownBanner(
  banners: Record<DocumentBannerId, DocumentBannerDescription | null>,
): ShownDocumentBanner | null {
  for (const [id, banner] of Object.entries(banners)) {
    if (banner && isBannerId(banners, id)) return {...banner, id}
  }
  return null
}

function isBannerId(
  banners: Record<DocumentBannerId, DocumentBannerDescription | null>,
  key: string,
): key is DocumentBannerId {
  return key in banners
}

/**
 * Decides the document pane's one banner, if any, and shares it with the pane through
 * `useDocumentBanner`. Every banner hook decides for itself whether its banner applies. Each is
 * registered under its banner's id, so no two banners share an id, and the order of the ids is
 * the priority: the first banner that applies wins.
 */
export function DocumentBannerProvider({
  children,
  referenceChangedBanner = null,
}: {
  children: ReactNode
  /** Structure decides this banner, since it watches the parent pane's reference field. */
  referenceChangedBanner?: DocumentBannerDescription | null
}) {
  const banners: Record<DocumentBannerId, DocumentBannerDescription | null> = {
    'archived-release': useArchivedReleaseDocumentBanner(),
    'deleted-document': useDeletedDocumentBanner(),
    'choose-new-document-destination': useChooseNewDocumentDestinationBanner(),
    'paused-scheduled-draft': usePausedScheduledDraftBanner(),
    'scheduled-release': useScheduledReleaseBanner(),
    'variant-definition-not-found': useVariantDefinitionNotFoundBanner(),
    'document-not-in-variant': useDocumentNotInVariantBanner(),
    'document-not-in-release': useDocumentNotInReleaseBanner(),
    'obsolete-draft': useObsoleteDraftBanner(),
    'scheduled-draft-override': useScheduledDraftOverrideBanner(),
    'insufficient-permission': useInsufficientPermissionBanner(),
    'revision-not-found': useRevisionNotFoundBanner(),
    'reference-changed': referenceChangedBanner,
    'deprecated-document-type': useDeprecatedDocumentTypeBanner(),
    'canvas-linked': useCanvasLinkedBanner(),
    'archived-selected-release': useArchivedSelectedReleaseBanner(),
    'unpublished-document': useUnpublishedDocumentBanner(),
    'see-draft': useSeeDraftBanner(),
    'open-release-to-edit': useOpenReleaseToEditBanner(),
  }

  return <DocumentBannerContext value={getShownBanner(banners)}>{children}</DocumentBannerContext>
}
