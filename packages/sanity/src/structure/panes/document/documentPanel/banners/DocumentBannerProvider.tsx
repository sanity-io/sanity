import {type ReactNode} from 'react'
import {DocumentBannerContext} from 'sanity/_singletons'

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
import {useReferenceChangedBanner} from './ReferenceChangedBanner'
import {useRevisionNotFoundBanner} from './RevisionNotFoundBanner'
import {useScheduledDraftOverrideBanner} from './ScheduledDraftOverrideBanner'
import {useScheduledReleaseBanner} from './ScheduledReleaseBanner'
import {useSeeDraftBanner} from './SeeDraftBanner'
import {useUnpublishedDocumentBanner} from './UnpublishedDocumentBanner'
import {useVariantDefinitionNotFoundBanner} from './VariantDefinitionNotFoundBanner'

/**
 * Decides the document pane's one banner, if any, and shares it with the pane through
 * `useDocumentBanner`. Every banner hook decides for itself whether its banner applies; the order
 * of this list is the priority, and the first banner that applies wins.
 */
export function DocumentBannerProvider({children}: {children: ReactNode}) {
  const banner =
    [
      useArchivedReleaseDocumentBanner(),
      useDeletedDocumentBanner(),
      useChooseNewDocumentDestinationBanner(),
      usePausedScheduledDraftBanner(),
      useScheduledReleaseBanner(),
      useVariantDefinitionNotFoundBanner(),
      useDocumentNotInVariantBanner(),
      useDocumentNotInReleaseBanner(),
      useObsoleteDraftBanner(),
      useScheduledDraftOverrideBanner(),
      useInsufficientPermissionBanner(),
      useRevisionNotFoundBanner(),
      useReferenceChangedBanner(),
      useDeprecatedDocumentTypeBanner(),
      useCanvasLinkedBanner(),
      useArchivedSelectedReleaseBanner(),
      useUnpublishedDocumentBanner(),
      useSeeDraftBanner(),
      useOpenReleaseToEditBanner(),
    ].find((candidate) => candidate !== null) ?? null

  return <DocumentBannerContext value={banner}>{children}</DocumentBannerContext>
}
