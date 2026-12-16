import {type ReleaseDocument} from '@sanity/client'
import {type ObjectSchemaType} from '@sanity/types'

import {type DocumentBannerId} from '../documentBannerDefinition'
import {type DocumentBannerState} from '../documentBannerState'

export const BANNER_DOCUMENT_ID = 'article-1'

function release(
  name: string,
  title: string,
  overrides: Partial<ReleaseDocument> = {},
): ReleaseDocument {
  return {
    _id: `_.releases.${name}`,
    _type: 'system.release',
    _rev: `rev-${name}`,
    _createdAt: '2025-01-02T12:00:00Z',
    _updatedAt: '2025-01-03T12:00:00Z',
    name,
    state: 'active',
    metadata: {title, releaseType: 'asap'},
    ...overrides,
  }
}

export const bannerReleases = {
  spring: release('rSpring', 'Spring launch'),
  summer: release('rSummer', 'Summer sale'),
  scheduled: release('rScheduled', 'Holiday campaign', {
    state: 'scheduled',
    publishAt: '2099-06-15T12:00:00.000Z',
    metadata: {
      title: 'Holiday campaign',
      releaseType: 'scheduled',
      intendedPublishAt: '2099-06-15T12:00:00.000Z',
    },
  }),
  archived: release('rWinter', 'Winter campaign', {state: 'archived'}),
}

/** A document pane state that shows no banner: the form of an editable, published document. */
export function noBannerState(
  schemaType: ObjectSchemaType,
  overrides: Partial<DocumentBannerState> = {},
): DocumentBannerState {
  return {
    isFormView: true,
    isPermissionsLoading: false,
    permissionGranted: true,
    requiredPermission: 'update',
    documentId: BANNER_DOCUMENT_ID,
    displayed: {_id: BANNER_DOCUMENT_ID, _type: schemaType.name},
    schemaType,
    selectedPerspective: 'drafts',
    isDeleted: false,
    isPausedScheduledDraft: false,
    variantBannerCase: {kind: 'none'},
    isScheduledDraftOverridden: false,
    revisionNotFound: false,
    canSeeDraft: false,
    ...overrides,
  }
}

/**
 * For each banner, what makes its own condition hold: on top of `noBannerState`, each one is the
 * banner the pane resolves to.
 */
export const bannerConditionStates: Record<DocumentBannerId, Partial<DocumentBannerState>> = {
  'archived-release': {archivedReleaseId: bannerReleases.archived.name},
  'deleted-document': {isDeleted: true},
  'choose-new-document-destination': {
    selectedPerspective: 'published',
    newDocumentDestination: {reason: 'PUBLISHED_NOT_WRITEABLE'},
  },
  'paused-scheduled-draft': {isPausedScheduledDraft: true},
  'scheduled-release': {
    selectedPerspective: bannerReleases.scheduled,
    scheduledRelease: bannerReleases.scheduled,
  },
  'variant-definition-not-found': {
    variantBannerCase: {kind: 'definition-not-found', requestedVariantName: 'deleted-variant'},
  },
  'document-not-in-variant': {variantBannerCase: {kind: 'create', perspective: 'drafts'}},
  'document-not-in-release': {
    selectedPerspective: bannerReleases.summer,
    notInRelease: {
      documentId: BANNER_DOCUMENT_ID,
      currentRelease: bannerReleases.summer,
      isScheduledRelease: false,
    },
  },
  'obsolete-draft': {
    obsoleteDraft: {reason: 'LIVE_EDIT_ACTIVE', draftId: `drafts.${BANNER_DOCUMENT_ID}`},
  },
  'scheduled-draft-override': {isScheduledDraftOverridden: true},
  'insufficient-permission': {permissionGranted: false},
  'revision-not-found': {revisionNotFound: true},
  'reference-changed': {referenceChanged: {refValue: 'article-2'}},
  'deprecated-document-type': {deprecatedTypeReason: 'Use the Article type instead.'},
  'canvas-linked': {
    canvasLink: {
      documentId: BANNER_DOCUMENT_ID,
      companionDoc: {
        _id: 'companion-1',
        canvasDocumentId: 'canvas-1',
        studioDocumentId: BANNER_DOCUMENT_ID,
        isStudioDocumentEditable: false,
      },
      isLockedByCanvas: true,
    },
  },
  'archived-selected-release': {
    selectedPerspective: bannerReleases.archived,
    archivedSelectedRelease: bannerReleases.archived,
  },
  'unpublished-document': {
    selectedPerspective: bannerReleases.summer,
    unpublishingRelease: bannerReleases.summer,
  },
  'see-draft': {selectedPerspective: 'published', canSeeDraft: true},
  'open-release-to-edit': {
    openReleaseToEdit: {
      releaseId: bannerReleases.spring.name,
      releases: [bannerReleases.spring],
      currentRelease: bannerReleases.spring,
    },
  },
}
