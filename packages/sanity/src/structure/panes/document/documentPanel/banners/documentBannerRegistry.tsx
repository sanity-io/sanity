import {ArchivedReleaseDocumentBanner} from './ArchivedReleaseDocumentBanner'
import {CanvasLinkedBanner} from './CanvasLinkedBanner'
import {ChooseNewDocumentDestinationBanner} from './ChooseNewDocumentDestinationBanner'
import {ArchivedSelectedReleaseBanner, DeletedDocumentBanner} from './DeletedDocumentBanners'
import {DeprecatedDocumentTypeBanner} from './DeprecatedDocumentTypeBanner'
import {
  defineDocumentBanner,
  type DocumentBannerCondition,
  type DocumentBannerDefinition,
} from './documentBannerDefinition'
import {type DocumentBannerState} from './documentBannerState'
import {DocumentNotInReleaseBanner} from './DocumentNotInReleaseBanner'
import {DocumentNotInVariantBanner, type NotInVariantBannerCase} from './DocumentNotInVariantBanner'
import {InsufficientPermissionBanner} from './InsufficientPermissionBanner'
import {ObsoleteDraftBanner} from './ObsoleteDraftBanner'
import {OpenReleaseToEditBanner} from './OpenReleaseToEditBanner'
import {PausedScheduledDraftBanner} from './PausedScheduledDraftBanner'
import {ReferenceChangedBanner} from './ReferenceChangedBanner'
import {RevisionNotFoundBanner} from './RevisionNotFoundBanner'
import {ScheduledDraftOverrideBanner} from './ScheduledDraftOverrideBanner'
import {ScheduledReleaseBanner} from './ScheduledReleaseBanner'
import {SeeDraftBanner} from './SeeDraftBanner'
import {UnpublishedDocumentBanner} from './UnpublishedDocumentBanner'
import {VariantDefinitionNotFoundBanner} from './VariantDefinitionNotFoundBanner'

type With<K extends keyof DocumentBannerState> = DocumentBannerState &
  Required<Pick<DocumentBannerState, K>>

const isFormView: DocumentBannerCondition = (state) => state.isFormView
const permissionsLoaded: DocumentBannerCondition = (state) => !state.isPermissionsLoading
const isDeleted: DocumentBannerCondition = (state) => state.isDeleted
const isPausedScheduledDraft: DocumentBannerCondition = (state) => state.isPausedScheduledDraft
const isVariantDefinitionNotFound: DocumentBannerCondition = (state) =>
  state.variantBannerCase.kind === 'definition-not-found'
const isScheduledDraftOverridden: DocumentBannerCondition = (state) =>
  state.isScheduledDraftOverridden
const lacksPermission: DocumentBannerCondition = (state) => !state.permissionGranted
const isRevisionNotFound: DocumentBannerCondition = (state) => state.revisionNotFound
const canSeeDraft: DocumentBannerCondition = (state) => state.canSeeDraft

/**
 * A deleted document shows its banner while a new document destination must be chosen too, before
 * the permissions have loaded: in the published perspective that is the only way to restore it.
 */
const permissionsLoadedOrMustChooseDestination: DocumentBannerCondition = (state) =>
  !state.isPermissionsLoading || state.newDocumentDestination !== undefined

const hasArchivedRelease = (state: DocumentBannerState): state is With<'archivedReleaseId'> =>
  state.archivedReleaseId !== undefined
const mustChooseNewDocumentDestination = (
  state: DocumentBannerState,
): state is With<'newDocumentDestination'> => state.newDocumentDestination !== undefined
const isInScheduledRelease = (state: DocumentBannerState): state is With<'scheduledRelease'> =>
  state.scheduledRelease !== undefined
const isNotInVariant = (
  state: DocumentBannerState,
): state is DocumentBannerState & {variantBannerCase: NotInVariantBannerCase} =>
  state.variantBannerCase.kind !== 'none' && state.variantBannerCase.kind !== 'definition-not-found'
const isNotInRelease = (state: DocumentBannerState): state is With<'notInRelease'> =>
  state.notInRelease !== undefined
const hasObsoleteDraft = (state: DocumentBannerState): state is With<'obsoleteDraft'> =>
  state.obsoleteDraft !== undefined
const hasReferenceChanged = (state: DocumentBannerState): state is With<'referenceChanged'> =>
  state.referenceChanged !== undefined
const isDeprecatedType = (state: DocumentBannerState): state is With<'deprecatedTypeReason'> =>
  state.deprecatedTypeReason !== undefined
const isLinkedToCanvas = (state: DocumentBannerState): state is With<'canvasLink'> =>
  state.canvasLink !== undefined
const isSelectedReleaseArchived = (
  state: DocumentBannerState,
): state is With<'archivedSelectedRelease'> => state.archivedSelectedRelease !== undefined
const isUnpublishedByRelease = (state: DocumentBannerState): state is With<'unpublishingRelease'> =>
  state.unpublishingRelease !== undefined
const onlyExistsInReleases = (state: DocumentBannerState): state is With<'openReleaseToEdit'> =>
  state.openReleaseToEdit !== undefined

/**
 * Every document pane banner and when it renders, in priority order: the pane shows the first one
 * whose conditions all hold (see `resolveDocumentBanner`), so at most one banner is ever shown.
 */
export const documentBannerRegistry: readonly DocumentBannerDefinition[] = [
  defineDocumentBanner({
    id: 'archived-release',
    conditions: [hasArchivedRelease],
    render: (state) => <ArchivedReleaseDocumentBanner releaseId={state.archivedReleaseId} />,
  }),
  defineDocumentBanner({
    id: 'deleted-document',
    conditions: [isDeleted, isFormView, permissionsLoadedOrMustChooseDestination],
    render: () => <DeletedDocumentBanner />,
  }),
  defineDocumentBanner({
    id: 'choose-new-document-destination',
    conditions: [mustChooseNewDocumentDestination],
    render: (state) => (
      <ChooseNewDocumentDestinationBanner
        schemaType={state.schemaType}
        selectedPerspective={state.selectedPerspective}
        reason={state.newDocumentDestination.reason}
      />
    ),
  }),
  defineDocumentBanner({
    id: 'paused-scheduled-draft',
    conditions: [isPausedScheduledDraft],
    render: () => <PausedScheduledDraftBanner />,
  }),
  defineDocumentBanner({
    id: 'scheduled-release',
    conditions: [isInScheduledRelease],
    render: (state) => <ScheduledReleaseBanner currentRelease={state.scheduledRelease} />,
  }),
  defineDocumentBanner({
    id: 'variant-definition-not-found',
    conditions: [isVariantDefinitionNotFound],
    render: () => <VariantDefinitionNotFoundBanner />,
  }),
  defineDocumentBanner({
    id: 'document-not-in-variant',
    conditions: [isNotInVariant],
    render: (state) => <DocumentNotInVariantBanner bannerCase={state.variantBannerCase} />,
  }),
  defineDocumentBanner({
    id: 'document-not-in-release',
    conditions: [isNotInRelease],
    render: (state) => <DocumentNotInReleaseBanner {...state.notInRelease} />,
  }),
  defineDocumentBanner({
    id: 'obsolete-draft',
    conditions: [hasObsoleteDraft, isFormView],
    render: (state) => (
      <ObsoleteDraftBanner
        displayed={state.displayed}
        documentId={state.documentId}
        draftId={state.obsoleteDraft.draftId}
        schemaType={state.schemaType}
        {...(state.obsoleteDraft.reason === 'LIVE_EDIT_ACTIVE'
          ? {i18nKey: 'banners.live-edit-draft-banner.text', isEditBlocking: true}
          : {i18nKey: 'banners.obsolete-draft.draft-model-inactive.text'})}
      />
    ),
  }),
  defineDocumentBanner({
    id: 'scheduled-draft-override',
    conditions: [isScheduledDraftOverridden, isFormView, permissionsLoaded],
    render: () => <ScheduledDraftOverrideBanner />,
  }),
  defineDocumentBanner({
    id: 'insufficient-permission',
    conditions: [lacksPermission, isFormView, permissionsLoaded],
    render: (state) => (
      <InsufficientPermissionBanner requiredPermission={state.requiredPermission} />
    ),
  }),
  defineDocumentBanner({
    id: 'revision-not-found',
    conditions: [isRevisionNotFound, isFormView, permissionsLoaded],
    render: () => <RevisionNotFoundBanner />,
  }),
  defineDocumentBanner({
    id: 'reference-changed',
    conditions: [hasReferenceChanged, isFormView, permissionsLoaded],
    render: (state) => <ReferenceChangedBanner refValue={state.referenceChanged.refValue} />,
  }),
  defineDocumentBanner({
    id: 'deprecated-document-type',
    conditions: [isDeprecatedType, isFormView, permissionsLoaded],
    render: (state) => <DeprecatedDocumentTypeBanner reason={state.deprecatedTypeReason} />,
  }),
  defineDocumentBanner({
    id: 'canvas-linked',
    conditions: [isLinkedToCanvas, isFormView, permissionsLoaded],
    render: (state) => <CanvasLinkedBanner {...state.canvasLink} />,
  }),
  defineDocumentBanner({
    id: 'archived-selected-release',
    conditions: [isSelectedReleaseArchived, isFormView, permissionsLoaded],
    render: (state) => <ArchivedSelectedReleaseBanner release={state.archivedSelectedRelease} />,
  }),
  defineDocumentBanner({
    id: 'unpublished-document',
    conditions: [isUnpublishedByRelease, isFormView, permissionsLoaded],
    render: (state) => <UnpublishedDocumentBanner release={state.unpublishingRelease} />,
  }),
  defineDocumentBanner({
    id: 'see-draft',
    conditions: [canSeeDraft, isFormView, permissionsLoaded],
    render: () => <SeeDraftBanner />,
  }),
  defineDocumentBanner({
    id: 'open-release-to-edit',
    conditions: [onlyExistsInReleases, isFormView, permissionsLoaded],
    render: (state) => <OpenReleaseToEditBanner {...state.openReleaseToEdit} />,
  }),
]
