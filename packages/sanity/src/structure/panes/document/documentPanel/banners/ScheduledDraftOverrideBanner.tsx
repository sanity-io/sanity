import {type SanityDocument} from '@sanity/client'
import {WarningOutlineIcon} from '@sanity/icons/WarningOutline'
import {usePerspective} from 'sanity'
import {Translate, useTranslation} from 'sanity/i18n'
import {Text} from 'ui5'

import {useFilteredReleases} from '../../../../../core/hooks/useFilteredReleases'
import {useDocumentVersions} from '../../../../../core/releases/hooks/useDocumentVersions'
import {getReleaseIdFromReleaseDocumentId} from '../../../../../core/releases/util/getReleaseIdFromReleaseDocumentId'
import {isReleaseScheduledOrScheduling} from '../../../../../core/releases/util/util'
import {useScheduledDraftDocument} from '../../../../../core/singleDocRelease/hooks/useScheduledDraftDocument'
import {getPublishedId, isDraftId} from '../../../../../core/util/draftUtils'
import {
  isCardinalityOneRelease,
  isPausedCardinalityOneRelease,
} from '../../../../../core/util/releaseUtils'
import {isDraftVersion} from '../../../../../core/util/versionsUtils'
import {type DocumentBannerDescription} from '../../../../../document-editor/banners/types'
import {getNavigationBadges} from '../../../../../document-editor/header/DocumentPanelNavigation/badges/getNavigationBadges'
import {usePaneRouter} from '../../../../components/paneRouter/usePaneRouter'
import {structureLocaleNamespace} from '../../../../i18n'
import {useDocumentPane} from '../../useDocumentPane'
import {getDisplayedVariantTarget, useFormBannersAllowed} from './bannerConditions'

/**
 * Whether editing the draft would override the document's scheduled draft: both belong to the
 * same published document, and the draft has moved on from the revision the schedule was based on.
 */
export function isScheduledDraftOverridden({
  draftDocument,
  scheduledDraftDocument,
}: {
  draftDocument: Partial<SanityDocument> | null
  scheduledDraftDocument: SanityDocument | undefined
}): boolean {
  const draftPublishedId = draftDocument?._id ? getPublishedId(draftDocument._id) : null
  const scheduledPublishedId = scheduledDraftDocument?._id
    ? getPublishedId(scheduledDraftDocument._id)
    : null

  const draftRev = draftDocument?._rev
  const scheduledBaseRev = scheduledDraftDocument?._system?.base?.rev

  const publishedDocumentsMatch =
    Boolean(draftPublishedId) && draftPublishedId === scheduledPublishedId
  const baseRevisionsDiffer = !draftRev || !scheduledBaseRev || draftRev !== scheduledBaseRev
  return publishedDocumentsMatch && baseRevisionsDiffer
}

/** The drafts perspective shows a draft that has moved on from the document's scheduled draft. */
export function useScheduledDraftOverrideBanner(): DocumentBannerDescription | null {
  const {t} = useTranslation(structureLocaleNamespace)
  const {displayed, documentId, targetDocumentState} = useDocumentPane()
  const {selectedPerspective} = usePerspective()
  const {params} = usePaneRouter()
  const allowed = useFormBannersAllowed()

  const filteredReleases = useFilteredReleases({
    historyVersion: params?.historyVersion,
    displayed,
    documentId,
  })
  const {versions} = useDocumentVersions({documentId})

  // A document can have one scheduled draft per variant, so only the releases the current lane
  // (the selected variant, or the base document) has a version in are considered. A paused
  // scheduled draft is among the not-current releases and a locked-in one among the current
  // releases, so both lists are searched.
  const laneReleaseIds = new Set(
    getNavigationBadges({
      versions,
      variantId:
        targetDocumentState.status === 'ready' ? targetDocumentState.variant?._id : undefined,
    }).releaseIds,
  )
  const scheduledDraftRelease = [
    ...filteredReleases.currentReleases,
    ...filteredReleases.notCurrentReleases,
  ].find(
    (release) =>
      isCardinalityOneRelease(release) &&
      (isReleaseScheduledOrScheduling(release) || isPausedCardinalityOneRelease(release)) &&
      laneReleaseIds.has(getReleaseIdFromReleaseDocumentId(release._id)),
  )

  const displayedVariantTarget = getDisplayedVariantTarget(targetDocumentState, displayed)
  const displayedIsDraft = Boolean(
    displayed?._id &&
    (isDraftId(displayed._id) ||
      (displayedVariantTarget && isDraftVersion(displayedVariantTarget))),
  )
  const applies = allowed && selectedPerspective === 'drafts' && displayedIsDraft

  // Only fetched while the drafts perspective shows a draft, the one case the banner can apply to.
  const {firstDocument: scheduledDraftDocument} = useScheduledDraftDocument(
    applies ? scheduledDraftRelease?._id : undefined,
  )

  if (
    !applies ||
    !scheduledDraftRelease ||
    !isScheduledDraftOverridden({draftDocument: displayed, scheduledDraftDocument})
  ) {
    return null
  }

  return {
    tone: 'caution',
    icon: WarningOutlineIcon,
    content: (
      <Text size={1} as="div" trim={true} tone="caution">
        <Translate t={t} i18nKey="banners.scheduled-draft-override-banner.text" />
      </Text>
    ),
  }
}
