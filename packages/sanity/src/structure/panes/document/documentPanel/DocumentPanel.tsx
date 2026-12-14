import {HStack} from '@astryxdesign/core/HStack'
import {VStack} from '@astryxdesign/core/VStack'
import * as stylex from '@stylexjs/stylex'
import {useEffect, useMemo, useRef, useState} from 'react'
import {type ReleaseDocument, usePerspective, useWorkspace} from 'sanity'

import {BoundaryElementProvider, PortalProvider, usePortal} from '../../../../core/astryx'
import {PortalBoundaryProvider} from '../../../../core/components/portalBoundary/PortalBoundaryProvider'
import {ScrollContainer} from '../../../../core/components/scroll/scrollContainer'
import {LegacyLayerProvider} from '../../../../core/components/transitional/LegacyLayerProvider'
import {VirtualizerScrollInstanceProvider} from '../../../../core/form/inputs/arrays/ArrayOfObjectsInput/List/VirtualizerScrollInstanceProvider'
import {useFilteredReleases} from '../../../../core/hooks/useFilteredReleases'
import {isPerspectiveWriteable} from '../../../../core/perspective/isPerspectiveWriteable'
import {useDocumentVersions} from '../../../../core/releases/hooks/useDocumentVersions'
import {isReleaseDocument} from '../../../../core/releases/store/types'
import {useArchivedReleases} from '../../../../core/releases/store/useArchivedReleases'
import {getReleaseIdFromReleaseDocumentId} from '../../../../core/releases/util/getReleaseIdFromReleaseDocumentId'
import {isGoingToUnpublish} from '../../../../core/releases/util/isGoingToUnpublish'
import {
  isDraftPerspective,
  isPublishedPerspective,
  isReleaseScheduledOrScheduling,
} from '../../../../core/releases/util/util'
import {usePausedScheduledDraft} from '../../../../core/singleDocRelease/hooks/usePausedScheduledDraft'
import {isNewDocument} from '../../../../core/store/document/isNewDocument'
import {getVersionFromId, isDraftId, isSystemBundle} from '../../../../core/util/draftUtils'
import {
  isCardinalityOneRelease,
  isPausedCardinalityOneRelease,
} from '../../../../core/util/releaseUtils'
import {isDraftVersion} from '../../../../core/util/versionsUtils'
import {PaneContent} from '../../../components/pane/PaneContent'
import {usePane} from '../../../components/pane/usePane'
import {usePaneLayout} from '../../../components/pane/usePaneLayout'
import {usePaneRouter} from '../../../components/paneRouter/usePaneRouter'
import {DOCUMENT_PANEL_PORTAL_ELEMENT} from '../../../constants'
import {hasObsoleteDraft} from '../../../hasObsoleteDraft'
import {mustChooseNewDocumentDestination} from '../../../mustChooseNewDocumentDestination'
import {useStructureTool} from '../../../useStructureTool'
import {DocumentInspectorPanel} from '../documentInspector/DocumentInspectorPanel'
import {InspectDialog} from '../inspectDialog/InspectDialog'
import {useDocumentPane} from '../useDocumentPane'
import {ArchivedReleaseDocumentBanner} from './banners/ArchivedReleaseDocumentBanner'
import {CanvasLinkedBanner} from './banners/CanvasLinkedBanner'
import {ChooseNewDocumentDestinationBanner} from './banners/ChooseNewDocumentDestinationBanner'
import {DeletedDocumentBanners} from './banners/DeletedDocumentBanners'
import {DeprecatedDocumentTypeBanner} from './banners/DeprecatedDocumentTypeBanner'
import {DocumentNotInReleaseBanner} from './banners/DocumentNotInReleaseBanner'
import {DocumentNotInVariantBanner} from './banners/DocumentNotInVariantBanner'
import {getVariantBannerCase} from './banners/getVariantBannerCase'
import {InsufficientPermissionBanner} from './banners/InsufficientPermissionBanner'
import {ObsoleteDraftBanner} from './banners/ObsoleteDraftBanner'
import {OpenReleaseToEditBanner} from './banners/OpenReleaseToEditBanner'
import {PausedScheduledDraftBanner} from './banners/PausedScheduledDraftBanner'
import {ReferenceChangedBanner} from './banners/ReferenceChangedBanner'
import {RevisionNotFoundBanner} from './banners/RevisionNotFoundBanner'
import {ScheduledDraftOverrideBanner} from './banners/ScheduledDraftOverrideBanner'
import {ScheduledReleaseBanner} from './banners/ScheduledReleaseBanner'
import {SeeDraftBanner} from './banners/SeeDraftBanner'
import {UnpublishedDocumentBanner} from './banners/UnpublishedDocumentBanner'
import {VariantDefinitionNotFoundBanner} from './banners/VariantDefinitionNotFoundBanner'
import {FormView} from './documentViews/FormView'
import {getNavigationBadges} from './header/DocumentPanelNavigation/badges/getNavigationBadges'
import {DocumentPanelSubHeader} from './header/DocumentPanelSubHeader'

const styles = stylex.create({
  formView: {
    flexBasis: '0%',
    flexGrow: 2,
  },
  documentBox: {
    flexBasis: '0%',
    flexGrow: 2,
    position: 'relative',
  },
  scroller: {
    height: '100%',
  },
  scrollerEnabled: {
    outline: 'none',
    overflow: 'auto',
    position: 'relative',
    scrollBehavior: 'smooth',
  },
})

interface DocumentPanelProps {
  footerHeight: number | null
  headerHeight: number | null
  isInspectOpen: boolean
  rootElement: HTMLDivElement | null
  setDocumentPanelPortalElement: (el: HTMLElement | null) => void
  footer: React.ReactNode
}

export const DocumentPanel = function DocumentPanel(props: DocumentPanelProps) {
  const {
    footerHeight,
    headerHeight,
    isInspectOpen,
    rootElement,
    setDocumentPanelPortalElement,
    footer,
  } = props
  const {
    activeViewId,
    displayed,
    documentId,
    editState,
    inspector,
    value,
    views,
    ready,
    schemaType,
    permissions,
    isPermissionsLoading,
    targetDocumentState,
  } = useDocumentPane()

  const {params} = usePaneRouter()
  const {collapsed: layoutCollapsed} = usePaneLayout()
  const {collapsed} = usePane()
  const parentPortal = usePortal()
  const {features} = useStructureTool()
  const [_portalElement, setPortalElement] = useState<HTMLDivElement | null>(null)
  const [documentScrollElement, setDocumentScrollElement] = useState<HTMLDivElement | null>(null)
  const formContainerElement = useRef<HTMLFormElement | null>(null)
  const workspace = useWorkspace()
  // The variant-not-found banner names a deleted variant by the title it had earlier this session.

  const requiredPermission = value._createdAt ? 'update' : 'create'

  const activeView = useMemo(
    () => views.find((view) => view.id === activeViewId) || views[0] || {type: 'form'},
    [activeViewId, views],
  )

  const showInspector = Boolean(!collapsed && inspector)
  // Keep the form mounted when the inspector takes over a collapsed layout.
  // Unmounting FormBuilder resets FullscreenPTEProvider, so a PTE that was in
  // full-pane mode comes back inline after the window is widened again.
  const showFormView = features.resizablePanes || !showInspector

  // Fullscreen PTE portals to this element. When the form is hidden, keep that
  // target inside the hidden subtree so the editor cannot cover the inspector.
  const portalElement: HTMLElement | null =
    features.splitPanes || !showFormView
      ? _portalElement || parentPortal.element
      : parentPortal.element

  // Calculate the height of the header
  const margins: [number, number, number, number] = useMemo(() => {
    if (layoutCollapsed) {
      return [headerHeight || 0, 0, footerHeight ? footerHeight + 2 : 2, 0]
    }

    return [0, 0, 2, 0]
  }, [layoutCollapsed, footerHeight, headerHeight])

  const formViewHidden = activeView.type !== 'form'

  const activeViewNode = useMemo(() => {
    if (activeView.type === 'component' && activeView.component) {
      const ActiveViewComponent = activeView.component
      return (
        <ActiveViewComponent
          document={{
            draft: editState?.draft || null,
            displayed: displayed || value,
            historical: displayed,
            published: editState?.published || null,
          }}
          documentId={documentId}
          options={activeView.options}
          schemaType={schemaType}
        />
      )
    }
    return false
  }, [activeView, displayed, documentId, editState?.draft, editState?.published, schemaType, value])

  const prevDocumentIdRef = useRef<string | undefined>(undefined)

  // Scroll to top when `documentId` changes (but not on initial render)
  useEffect(() => {
    if (!documentScrollElement?.scrollTo) return

    // Skip scroll on initial render
    if (prevDocumentIdRef.current === undefined) {
      prevDocumentIdRef.current = documentId
      return
    }

    // Only scroll if documentId actually changed
    if (prevDocumentIdRef.current !== documentId) {
      documentScrollElement.scrollTo(0, 0)
      prevDocumentIdRef.current = documentId
    }
  }, [documentId, documentScrollElement])

  // Pass portal element to `DocumentPane`
  useEffect(() => {
    if (portalElement) {
      setDocumentPanelPortalElement(portalElement)
    }
  }, [portalElement, setDocumentPanelPortalElement])

  const inspectDialog = useMemo(() => {
    return isInspectOpen ? (
      <LegacyLayerProvider zOffset="inspectorDialog">
        <InspectDialog value={displayed || value} />
      </LegacyLayerProvider>
    ) : null
  }, [isInspectOpen, displayed, value])

  const {selectedReleaseId, selectedPerspectiveName, selectedPerspective} = usePerspective()

  const hasDocumentInRelease =
    selectedPerspectiveName &&
    targetDocumentState.status === 'ready' &&
    Boolean(targetDocumentState.targetDocument)

  const filteredReleases = useFilteredReleases({
    historyVersion: params?.historyVersion,
    displayed,
    documentId,
  })
  const {versions: documentVersions} = useDocumentVersions({documentId})

  const {isPaused: isPausedDraft} = usePausedScheduledDraft()

  const {data: archivedReleases} = useArchivedReleases()

  // When viewing an archived scheduled draft, the release is no longer among the
  // active releases, so `selectedPerspective` falls back to a plain release-id
  // string. Resolve the selected release from the archived releases and inspect
  // its state directly: a scheduled draft is a cardinality-one release. This lets
  // us show the archived release banner instead of the "add to release" banner.
  const archivedScheduledDraftRelease = useMemo(
    () =>
      archivedReleases.find(
        (release) =>
          getReleaseIdFromReleaseDocumentId(release._id) === selectedPerspectiveName &&
          isCardinalityOneRelease(release),
      ),
    [archivedReleases, selectedPerspectiveName],
  )
  const banners = useMemo(() => {
    const archivedReleaseId =
      params?.historyVersion ??
      (archivedScheduledDraftRelease
        ? getReleaseIdFromReleaseDocumentId(archivedScheduledDraftRelease._id)
        : undefined)
    if (archivedReleaseId) {
      return <ArchivedReleaseDocumentBanner releaseId={archivedReleaseId} />
    }

    const deletedDocumentBanners = activeView.type === 'form' ? <DeletedDocumentBanners /> : null

    const isScheduledRelease =
      isReleaseDocument(selectedPerspective) && isReleaseScheduledOrScheduling(selectedPerspective)

    // Variant versions have opaque ids, so whether a variant document is displayed comes from the
    // resolved target rather than from the id.
    const displayedVariantTarget =
      targetDocumentState.status === 'ready' &&
      targetDocumentState.variant &&
      displayed?._id &&
      targetDocumentState.targetDocument?._id === displayed._id
        ? targetDocumentState.targetDocument
        : undefined

    const documentInScheduledRelease = Boolean(
      isScheduledRelease &&
      displayed?._id &&
      (getVersionFromId(displayed?._id) === selectedReleaseId || displayedVariantTarget),
    )

    const isSelectedPerspectiveWriteable = isPerspectiveWriteable({
      selectedPerspective,
      isDraftModelEnabled: workspace.document.drafts.enabled,
      schemaType,
    })

    if (
      mustChooseNewDocumentDestination({
        isSelectedPerspectiveWriteable,
        editState,
      })
    ) {
      return (
        <>
          {!isSelectedPerspectiveWriteable.result && (
            <ChooseNewDocumentDestinationBanner
              schemaType={schemaType}
              selectedPerspective={selectedPerspective}
              reason={isSelectedPerspectiveWriteable.reason}
            />
          )}
          {deletedDocumentBanners}
        </>
      )
    }

    if (isPausedDraft && displayed?._id) {
      return <PausedScheduledDraftBanner />
    }

    if (documentInScheduledRelease) {
      return <ScheduledReleaseBanner currentRelease={selectedPerspective as ReleaseDocument} />
    }

    const allFilteredReleases = [
      ...filteredReleases.currentReleases,
      ...filteredReleases.notCurrentReleases,
    ]
    // A document can have one scheduled draft per variant, so only the releases the current lane
    // (the selected variant, or the base document) has a version in are considered.
    const laneReleaseIds = new Set(
      getNavigationBadges({
        versions: documentVersions,
        variantId:
          targetDocumentState.status === 'ready' ? targetDocumentState.variant?._id : undefined,
      }).releaseIds,
    )
    // if the scheduled draft is paused then it will be available in notCurrentReleases
    // otherwise a locked-in scheduled draft will be available in currentReleases
    // so must look across both to find the scheduled draft release
    const scheduledCardinalityOneRelease = allFilteredReleases.find(
      (release) =>
        isCardinalityOneRelease(release) &&
        (isReleaseScheduledOrScheduling(release) || isPausedCardinalityOneRelease(release)) &&
        laneReleaseIds.has(getReleaseIdFromReleaseDocumentId(release._id)),
    )

    const isPinnedDraftOrPublish = isSystemBundle(selectedPerspective)

    // A creatable missing draft variant is editable: typing creates the document at the
    // server-advertised id, so it gets no variant banner and falls through to the banners below.
    const variantBannerCase = getVariantBannerCase({
      targetDocumentState,
      perspective: isPublishedPerspective(selectedPerspective)
        ? 'published'
        : isDraftPerspective(selectedPerspective)
          ? 'drafts'
          : isScheduledRelease
            ? 'locked-release'
            : 'release',
      hasDrafts: workspace.document.drafts.enabled && !schemaType?.liveEdit,
    })

    if (variantBannerCase.kind === 'definition-not-found') {
      return <VariantDefinitionNotFoundBanner />
    }

    if (variantBannerCase.kind !== 'none') {
      return <DocumentNotInVariantBanner bannerCase={variantBannerCase} />
    }

    const isCurrentVersionGoingToUnpublish =
      editState?.version && isGoingToUnpublish(editState?.version)

    if (
      !isSystemBundle(selectedPerspective) &&
      displayed?._id &&
      selectedPerspectiveName &&
      !hasDocumentInRelease &&
      ready &&
      !isPinnedDraftOrPublish &&
      isNewDocument(editState) === false &&
      !isCurrentVersionGoingToUnpublish
    ) {
      return (
        <DocumentNotInReleaseBanner
          documentId={value._id}
          currentRelease={selectedPerspective}
          isScheduledRelease={isScheduledRelease}
        />
      )
    }

    const displayedHasObsoleteDraft = hasObsoleteDraft({targetDocumentState, workspace, schemaType})

    if (activeView.type === 'form' && !selectedReleaseId && displayedHasObsoleteDraft.result) {
      if (displayedHasObsoleteDraft.reason === 'DRAFT_MODEL_INACTIVE') {
        return (
          <ObsoleteDraftBanner
            displayed={displayed}
            documentId={documentId}
            schemaType={schemaType}
            i18nKey="banners.obsolete-draft.draft-model-inactive.text"
          />
        )
      }

      if (displayedHasObsoleteDraft.reason === 'LIVE_EDIT_ACTIVE') {
        return (
          <ObsoleteDraftBanner
            displayed={displayed}
            documentId={documentId}
            schemaType={schemaType}
            i18nKey="banners.live-edit-draft-banner.text"
            isEditBlocking
          />
        )
      }
    }

    if (activeView.type !== 'form' || isPermissionsLoading) return null
    const displayedIsDraft =
      displayed?._id &&
      (isDraftId(displayed._id) ||
        (displayedVariantTarget && isDraftVersion(displayedVariantTarget)))

    return (
      <>
        {selectedPerspective === 'drafts' && scheduledCardinalityOneRelease && displayedIsDraft && (
          <ScheduledDraftOverrideBanner
            releaseId={scheduledCardinalityOneRelease._id}
            draftDocument={displayed}
          />
        )}
        {!permissions?.granted && (
          <InsufficientPermissionBanner requiredPermission={requiredPermission} />
        )}
        <RevisionNotFoundBanner />
        <ReferenceChangedBanner />
        <DeprecatedDocumentTypeBanner />
        <CanvasLinkedBanner />
        {deletedDocumentBanners}
        <UnpublishedDocumentBanner />
        <SeeDraftBanner />
        <OpenReleaseToEditBanner
          documentId={displayed?._id ?? documentId}
          isPinnedDraftOrPublished={isPinnedDraftOrPublish}
        />
      </>
    )
  }, [
    params?.historyVersion,
    archivedScheduledDraftRelease,
    selectedPerspective,
    displayed,
    selectedReleaseId,
    selectedPerspectiveName,
    editState,
    hasDocumentInRelease,
    ready,
    activeView.type,
    isPermissionsLoading,
    permissions?.granted,
    requiredPermission,
    documentId,
    value._id,
    schemaType,
    filteredReleases,
    documentVersions,
    workspace,
    isPausedDraft,
    targetDocumentState,
  ])
  const portalElements = useMemo(
    () => ({documentScrollElement: documentScrollElement}),
    [documentScrollElement],
  )

  const inspectorPortalElements = {
    ...parentPortal.elements,
    [DOCUMENT_PANEL_PORTAL_ELEMENT]: showFormView ? portalElement : parentPortal.element,
  }

  return (
    <PaneContent>
      <HStack height="100%">
        <div
          data-testid="document-panel-form-view"
          hidden={!showFormView}
          style={{display: showFormView ? 'contents' : 'none'}}
        >
          <VStack height="100%" xstyle={styles.formView}>
            <LegacyLayerProvider zOffset="paneHeader">
              {banners}
              <DocumentPanelSubHeader />
            </LegacyLayerProvider>
            <div {...stylex.props(styles.documentBox)}>
              {/* The scroll container is the visible region for everything portaled into the pane
                  (between the sticky header and footer): popovers that escape dialogs use it as
                  their boundary, see PortalBoundaryProvider. */}
              <PortalBoundaryProvider element={documentScrollElement} portalElement={portalElement}>
                <PortalProvider element={portalElement} __unstable_elements={portalElements}>
                  <BoundaryElementProvider element={documentScrollElement}>
                    <VirtualizerScrollInstanceProvider
                      scrollElement={documentScrollElement}
                      containerElement={formContainerElement}
                    >
                      <ScrollContainer
                        className={
                          stylex.props(styles.scroller, !layoutCollapsed && styles.scrollerEnabled)
                            .className
                        }
                        data-testid="document-panel-scroller"
                        ref={setDocumentScrollElement}
                      >
                        <FormView
                          hidden={formViewHidden}
                          margins={margins}
                          ref={formContainerElement}
                        />
                        {activeViewNode}
                      </ScrollContainer>

                      {inspectDialog}

                      <div data-testid="document-panel-portal" ref={setPortalElement} />
                    </VirtualizerScrollInstanceProvider>
                  </BoundaryElementProvider>
                </PortalProvider>
              </PortalBoundaryProvider>
            </div>

            {footer}
          </VStack>
        </div>
        {showInspector && (
          <BoundaryElementProvider element={rootElement}>
            <PortalProvider
              element={parentPortal.element}
              __unstable_elements={inspectorPortalElements}
            >
              <DocumentInspectorPanel
                documentId={documentId}
                documentType={schemaType.name}
                flex={1}
              />
            </PortalProvider>
          </BoundaryElementProvider>
        )}
      </HStack>
    </PaneContent>
  )
}
