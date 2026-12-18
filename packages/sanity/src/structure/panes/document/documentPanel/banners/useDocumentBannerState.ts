import {type ReleaseDocument, type SanityDocument} from '@sanity/client'
import {useMemo} from 'react'
import {isDeprecatedSchemaType, usePerspective, useWorkspace} from 'sanity'

import {useCanvasCompanionDoc} from '../../../../../core/canvas/actions/useCanvasCompanionDoc'
import {useFilteredReleases} from '../../../../../core/hooks/useFilteredReleases'
import {getTargetSiblings} from '../../../../../core/hooks/useTargetDocumentState'
import {isPerspectiveWriteable} from '../../../../../core/perspective/isPerspectiveWriteable'
import {useDocumentVersions} from '../../../../../core/releases/hooks/useDocumentVersions'
import {useOnlyHasVersions} from '../../../../../core/releases/hooks/useOnlyHasVersions'
import {isReleaseDocument} from '../../../../../core/releases/store/types'
import {useActiveReleases} from '../../../../../core/releases/store/useActiveReleases'
import {useArchivedReleases} from '../../../../../core/releases/store/useArchivedReleases'
import {getReleaseIdFromReleaseDocumentId} from '../../../../../core/releases/util/getReleaseIdFromReleaseDocumentId'
import {isGoingToUnpublish} from '../../../../../core/releases/util/isGoingToUnpublish'
import {
  isDraftPerspective,
  isPublishedPerspective,
  isReleaseScheduledOrScheduling,
} from '../../../../../core/releases/util/util'
import {usePausedScheduledDraft} from '../../../../../core/singleDocRelease/hooks/usePausedScheduledDraft'
import {useScheduledDraftDocument} from '../../../../../core/singleDocRelease/hooks/useScheduledDraftDocument'
import {isNewDocument} from '../../../../../core/store/document/isNewDocument'
import {
  getPublishedId,
  getVersionFromId,
  isDraftId,
  isSystemBundle,
  isVersionId,
} from '../../../../../core/util/draftUtils'
import {
  isCardinalityOneRelease,
  isPausedCardinalityOneRelease,
} from '../../../../../core/util/releaseUtils'
import {isDraftVersion} from '../../../../../core/util/versionsUtils'
import {usePaneRouter} from '../../../../components/paneRouter/usePaneRouter'
import {hasObsoleteDraft} from '../../../../hasObsoleteDraft'
import {mustChooseNewDocumentDestination} from '../../../../mustChooseNewDocumentDestination'
import {shouldShowSeeDraftBanner} from '../../../../shouldShowSeeDraftBanner'
import {useDocumentPane} from '../../useDocumentPane'
import {getNavigationBadges} from '../header/DocumentPanelNavigation/badges/getNavigationBadges'
import {type DocumentBannerState} from './documentBannerState'
import {getVariantBannerCase} from './getVariantBannerCase'
import {useReferenceChangedState} from './ReferenceChangedBanner'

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

  const publishedDocumentsMatch = draftPublishedId === scheduledPublishedId
  const baseRevisionsDiffer = !draftRev || !scheduledBaseRev || draftRev !== scheduledBaseRev
  return publishedDocumentsMatch && baseRevisionsDiffer
}

/**
 * The active releases that hold a version of a document that only exists in releases, while the
 * drafts or published perspective is pinned. `undefined` when the document can be edited here.
 * Scheduled drafts (cardinality-one releases) are left out.
 */
export function getOpenReleaseToEdit({
  documentId,
  isPinnedDraftOrPublished,
  onlyHasVersions,
  activeReleases,
  documentVersions,
}: {
  documentId: string
  isPinnedDraftOrPublished: boolean
  onlyHasVersions: boolean
  activeReleases: ReleaseDocument[]
  documentVersions: string[]
}): DocumentBannerState['openReleaseToEdit'] {
  if (!isVersionId(documentId) || !onlyHasVersions || !isPinnedDraftOrPublished) {
    return undefined
  }

  const releases = activeReleases.filter((release) => {
    const hasDocumentVersion = documentVersions.some(
      (versionId) =>
        getReleaseIdFromReleaseDocumentId(release._id) === (getVersionFromId(versionId) ?? ''),
    )
    return hasDocumentVersion && !isCardinalityOneRelease(release)
  })

  if (releases.length === 0) {
    return undefined
  }

  const releaseId = getVersionFromId(documentId) ?? ''
  return {
    releaseId,
    releases,
    currentRelease: activeReleases.find((release) => release._id.includes(releaseId)),
  }
}

/**
 * Collects the data every document banner condition reads. This is the only place the banners'
 * data is subscribed to: the banners themselves never decide whether they are shown.
 */
export function useDocumentBannerState({isFormView}: {isFormView: boolean}): DocumentBannerState {
  const {
    displayed,
    documentId,
    editState,
    value,
    ready,
    schemaType,
    permissions,
    isPermissionsLoading,
    targetDocumentState,
    isDeleted,
    isDeleting,
    revisionNotFound,
  } = useDocumentPane()
  const {params} = usePaneRouter()
  const workspace = useWorkspace()
  const {selectedReleaseId, selectedPerspectiveName, selectedPerspective} = usePerspective()

  const filteredReleases = useFilteredReleases({
    historyVersion: params?.historyVersion,
    displayed,
    documentId,
  })
  const {versions: documentVersions} = useDocumentVersions({documentId})
  const {isPaused: isPausedDraft} = usePausedScheduledDraft()
  const {data: archivedReleases} = useArchivedReleases()
  const {data: activeReleases} = useActiveReleases()
  const referenceChanged = useReferenceChangedState()

  const displayedId = displayed?._id || documentId
  const {companionDoc, isLockedByCanvas} = useCanvasCompanionDoc(displayedId)

  const openReleaseDocumentId = displayed?._id ?? documentId
  const onlyHasVersions = useOnlyHasVersions({documentId: openReleaseDocumentId})
  const {data: openReleaseDocumentVersions} = useDocumentVersions({
    documentId: openReleaseDocumentId,
  })

  // When viewing an archived scheduled draft, the release is no longer among the active releases,
  // so `selectedPerspective` falls back to a plain release-id string. Resolve the selected release
  // from the archived releases and inspect its state directly: a scheduled draft is a
  // cardinality-one release. This shows the archived release banner instead of the "add to
  // release" banner.
  const archivedScheduledDraftRelease = useMemo(
    () =>
      archivedReleases.find(
        (release) =>
          getReleaseIdFromReleaseDocumentId(release._id) === selectedPerspectiveName &&
          isCardinalityOneRelease(release),
      ),
    [archivedReleases, selectedPerspectiveName],
  )

  // A document can have one scheduled draft per variant, so only the releases the current lane
  // (the selected variant, or the base document) has a version in are considered. A paused
  // scheduled draft is among the not-current releases and a locked-in one among the current
  // releases, so both lists are searched.
  const scheduledCardinalityOneRelease = useMemo(() => {
    const laneReleaseIds = new Set(
      getNavigationBadges({
        versions: documentVersions,
        variantId:
          targetDocumentState.status === 'ready' ? targetDocumentState.variant?._id : undefined,
      }).releaseIds,
    )
    return [...filteredReleases.currentReleases, ...filteredReleases.notCurrentReleases].find(
      (release) =>
        isCardinalityOneRelease(release) &&
        (isReleaseScheduledOrScheduling(release) || isPausedCardinalityOneRelease(release)) &&
        laneReleaseIds.has(getReleaseIdFromReleaseDocumentId(release._id)),
    )
  }, [documentVersions, filteredReleases, targetDocumentState])

  // Variant versions have opaque ids, so whether a variant document is displayed comes from the
  // resolved target rather than from the id.
  const displayedVariantTarget =
    targetDocumentState.status === 'ready' &&
    targetDocumentState.variant &&
    displayed?._id &&
    targetDocumentState.targetDocument?._id === displayed._id
      ? targetDocumentState.targetDocument
      : undefined
  const displayedIsDraft = Boolean(
    displayed?._id &&
    (isDraftId(displayed._id) ||
      (displayedVariantTarget && isDraftVersion(displayedVariantTarget))),
  )

  // Only a draft shown in the drafts perspective can override the scheduled draft, so the scheduled
  // draft document (which validates the release's documents) is only loaded then.
  const {firstDocument: scheduledDraftDocument} = useScheduledDraftDocument(
    selectedPerspective === 'drafts' && displayedIsDraft
      ? scheduledCardinalityOneRelease?._id
      : undefined,
  )

  return useMemo((): DocumentBannerState => {
    const isScheduledRelease =
      isReleaseDocument(selectedPerspective) && isReleaseScheduledOrScheduling(selectedPerspective)
    const isPinnedDraftOrPublished = isSystemBundle(selectedPerspective)

    const isSelectedPerspectiveWriteable = isPerspectiveWriteable({
      selectedPerspective,
      isDraftModelEnabled: workspace.document.drafts.enabled,
      schemaType,
    })

    const hasDocumentInRelease =
      selectedPerspectiveName &&
      targetDocumentState.status === 'ready' &&
      Boolean(targetDocumentState.targetDocument)
    const isCurrentVersionGoingToUnpublish =
      editState?.version && isGoingToUnpublish(editState.version)

    const displayedHasObsoleteDraft = hasObsoleteDraft({targetDocumentState, workspace, schemaType})
    const obsoleteDraftId = getTargetSiblings(targetDocumentState)?.draft?._id

    const archivedSelectedRelease =
      ready &&
      !isPublishedPerspective(selectedPerspective) &&
      !isDraftPerspective(selectedPerspective) &&
      isReleaseDocument(selectedPerspective) &&
      selectedPerspective.state === 'archived'
        ? selectedPerspective
        : undefined

    return {
      isFormView,
      isPermissionsLoading,
      permissionGranted: Boolean(permissions?.granted),
      requiredPermission: value._createdAt ? 'update' : 'create',
      documentId,
      displayed,
      schemaType,
      selectedPerspective,

      archivedReleaseId:
        params?.historyVersion ??
        (archivedScheduledDraftRelease
          ? getReleaseIdFromReleaseDocumentId(archivedScheduledDraftRelease._id)
          : undefined),
      isDeleted: ready && !archivedSelectedRelease && isDeleted && !isDeleting,
      newDocumentDestination:
        !isSelectedPerspectiveWriteable.result &&
        mustChooseNewDocumentDestination({isSelectedPerspectiveWriteable, editState})
          ? {reason: isSelectedPerspectiveWriteable.reason}
          : undefined,
      isPausedScheduledDraft: Boolean(isPausedDraft && displayed?._id),
      scheduledRelease:
        isScheduledRelease &&
        displayed?._id &&
        (getVersionFromId(displayed._id) === selectedReleaseId || displayedVariantTarget)
          ? selectedPerspective
          : undefined,
      variantBannerCase: getVariantBannerCase({
        targetDocumentState,
        perspective: isPublishedPerspective(selectedPerspective)
          ? 'published'
          : isDraftPerspective(selectedPerspective)
            ? 'drafts'
            : isScheduledRelease
              ? 'locked-release'
              : 'release',
        hasDrafts: workspace.document.drafts.enabled && !schemaType?.liveEdit,
      }),
      notInRelease:
        !isSystemBundle(selectedPerspective) &&
        displayed?._id &&
        selectedPerspectiveName &&
        !hasDocumentInRelease &&
        ready &&
        isNewDocument(editState) === false &&
        !isCurrentVersionGoingToUnpublish
          ? {documentId: value._id, currentRelease: selectedPerspective, isScheduledRelease}
          : undefined,
      obsoleteDraft:
        !selectedReleaseId && displayedHasObsoleteDraft.result && obsoleteDraftId
          ? {reason: displayedHasObsoleteDraft.reason, draftId: obsoleteDraftId}
          : undefined,

      isScheduledDraftOverridden: Boolean(
        selectedPerspective === 'drafts' &&
        scheduledCardinalityOneRelease &&
        displayedIsDraft &&
        isScheduledDraftOverridden({draftDocument: displayed, scheduledDraftDocument}),
      ),
      revisionNotFound,
      referenceChanged,
      deprecatedTypeReason: isDeprecatedSchemaType(schemaType)
        ? schemaType.deprecated.reason
        : undefined,
      canvasLink: companionDoc
        ? {documentId: displayedId, companionDoc, isLockedByCanvas}
        : undefined,
      archivedSelectedRelease,
      unpublishingRelease:
        isReleaseDocument(selectedPerspective) &&
        (isGoingToUnpublish(value) || isCurrentVersionGoingToUnpublish)
          ? selectedPerspective
          : undefined,
      canSeeDraft: shouldShowSeeDraftBanner({
        selectedPerspective,
        schemaType,
        workspace,
        siblings: getTargetSiblings(targetDocumentState),
        isHistoryRevision: Boolean(params?.rev),
      }),
      openReleaseToEdit: getOpenReleaseToEdit({
        documentId: openReleaseDocumentId,
        isPinnedDraftOrPublished,
        onlyHasVersions,
        activeReleases,
        documentVersions: openReleaseDocumentVersions,
      }),
    }
  }, [
    activeReleases,
    archivedScheduledDraftRelease,
    companionDoc,
    displayed,
    displayedId,
    displayedIsDraft,
    displayedVariantTarget,
    documentId,
    editState,
    isDeleted,
    isDeleting,
    isFormView,
    isLockedByCanvas,
    isPausedDraft,
    isPermissionsLoading,
    onlyHasVersions,
    openReleaseDocumentId,
    openReleaseDocumentVersions,
    params?.historyVersion,
    params?.rev,
    permissions?.granted,
    ready,
    referenceChanged,
    revisionNotFound,
    scheduledCardinalityOneRelease,
    scheduledDraftDocument,
    schemaType,
    selectedPerspective,
    selectedPerspectiveName,
    selectedReleaseId,
    targetDocumentState,
    value,
    workspace,
  ])
}
