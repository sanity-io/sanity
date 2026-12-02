import {useTelemetry} from '@sanity/telemetry/react'
import {useActorRef, useSelector} from '@xstate/react'
import {
  type ChangeEvent,
  type ComponentType,
  type RefAttributes,
  useImperativeHandle,
  useMemo,
} from 'react'
import {
  combineLatest,
  debounceTime,
  filter,
  firstValueFrom,
  map,
  type Observable,
  startWith,
  Subject,
  timeout,
} from 'rxjs'
import {type ActorRefFromLogic, fromObservable, fromPromise} from 'xstate'

import {STUDIO_DSN} from '../../error/sentry/sentryErrorReporter'
import {StudioFeedbackDialog} from '../../feedback/components/StudioFeedbackDialog'
import {useFeedbackTelemetry} from '../../feedback/hooks/useFeedbackTelemetry'
import {useClient} from '../../hooks/useClient'
import {useSchema} from '../../hooks/useSchema'
import {useTranslation} from '../../i18n/hooks/useTranslation'
import {studioLocaleNamespace} from '../../i18n/localeNamespaces'
import {usePerspective} from '../../perspective/usePerspective'
import {useSetVariant} from '../../perspective/useSetVariant'
import {VersionContextMenuDialogs} from '../../releases/components/documentHeader/contextMenu/VersionContextMenuDialogs'
import {VersionContextMenuPopover} from '../../releases/components/documentHeader/contextMenu/VersionContextMenuPopover'
import {useDocumentVersionsObservable} from '../../releases/hooks/useDocumentVersions'
import {useVersionContextMenu} from '../../releases/hooks/useVersionContextMenu'
import {type VersionInfoDocumentStub} from '../../releases/store/types'
import {useActiveReleases} from '../../releases/store/useActiveReleases'
import {useReleasesStore} from '../../releases/store/useReleasesStore'
import {getReleaseIdFromReleaseDocumentId} from '../../releases/util/getReleaseIdFromReleaseDocumentId'
import {useReleasesToolAvailable} from '../../schedules/hooks/useReleasesToolAvailable'
import {useAgentBundlesStore} from '../../store/agent/useAgentBundles'
import {useWorkspace} from '../../studio/workspace'
import {DEFAULT_STUDIO_CLIENT_OPTIONS} from '../../studioClient'
import {getPublishedId, type SystemBundle} from '../../util/draftUtils'
import {getDocumentVersionVariantId} from '../../util/getDocumentVersionVariant'
import {useVariantDocumentOperations} from '../../variants/hooks/useVariantDocumentOperations'
import {useVariantsStore} from '../../variants/store/useVariantsStore'
import {
  type DocumentGroupInventoryLocation,
  DocumentGroupInventoryVersionCreated,
  DocumentGroupInventoryVersionSelected,
  getInventoryVersionTelemetry,
} from '../__telemetry__/documentGroupInventory.telemetry'
import {deletionMachine, type ReferringDocuments} from '../machines/deletionMachine'
import {documentGroupInventoryMachine} from '../machines/documentGroupInventoryMachine'
import {selectionMachine, type Variant} from '../machines/selectionMachine'
import {
  type VariantCreationBundle,
  variantCreationMachine,
} from '../machines/variantCreationMachine'
import {
  type DocumentGroupInventoryComponents,
  type DocumentGroupInventoryPerspectiveList,
} from '../types'
import {resolveServedVersion, type ServedStatus} from '../utils/resolveServedVersion'
import {Body} from './Body'
import {ConfirmDeleteDialog} from './ConfirmDeleteDialog'
import {Container} from './Container'
import {CreateVariant} from './CreateVariant/CreateVariant'
import {getVariantBaseVersion} from './CreateVariant/getVariantBaseVersion'
import {useCreateVariantRequest} from './CreateVariant/useCreateVariantRequest'
import {DocumentGroupEntry, resolveVariantRelease} from './DocumentGroupEntry'
import {DocumentGroupSet} from './DocumentGroupSet'
import {InventoryHeader} from './InventoryHeader'
import {useVariantPendingReleases} from './useVariantPendingReleases'
import {VariantCheckbox} from './VariantSet/VariantCheckbox'

interface DocumentGroupInventoryBaseProps {
  documentId: string
  documentType: string
  /** Where the inventory is rendered, reported with the versions picked in it. */
  location: DocumentGroupInventoryLocation
  /**
   * The id of the document version to mark as currently viewed. Defaults to
   * {@link DocumentGroupInventoryBaseProps.documentId}.
   */
  selectedId?: string
  /**
   * Called when a version's primary action fires. What "picking" a version
   * means is the consumer's decision: switching the studio's perspective,
   * navigating elsewhere, and so on.
   */
  onSelect: (document: VersionInfoDocumentStub) => void
}

/**
 * Props for the full inventory: the document group's versions plus the actions that mutate
 * them (selection, deletion, variant creation, and the version context menu).
 *
 * @internal
 */
export interface DocumentGroupInventoryManageProps extends DocumentGroupInventoryBaseProps {
  mode: 'manage'
  /**
   * The name of the portal element used to render popovers and dialogs (e.g.
   * the document panel portal provided by the structure tool).
   */
  portalElementName: string
  /**
   * Derived perspective list state for the inventory document.
   */
  perspectiveList: DocumentGroupInventoryPerspectiveList
  /**
   * Observable describing the documents that refer to the inventory document.
   */
  referringDocuments$: Observable<ReferringDocuments>
  /**
   * Pane-coupled presentational components injected by the consumer.
   */
  components: DocumentGroupInventoryComponents
  /**
   * A variant to create: when set, the inventory opens its Create variant form with Variant set
   * to this variant id (Add to and Start from keep their own defaults: the current perspective and
   * the nearest version), and focus goes to the form's Create button. The structure tool sets it
   * from the document pane's `createVariant` param.
   */
  createVariantId?: string
  /**
   * Called once the form that `createVariantId` opened closes, by creating the variant or by
   * cancelling, or straight away when the form cannot open. The consumer clears its request here.
   */
  onCreateVariantClose?: () => void
  /**
   * Whether another action in the view is its one filled button, so the inventory's Create variant
   * steps down to a secondary button. The structure tool sets it while the document pane's banner
   * shows Add to release (a release is selected and the document, or the selected variant, is not
   * in it). Otherwise Create variant is the filled button.
   */
  createVariantSecondary?: boolean
}

/**
 * Props for the selection-only inventory. It renders the same named sets of document versions
 * (variants, releases, draft/published, anonymous bundles), but every mutative action is refused
 * by the machines, so none of the manage-mode wiring is required.
 *
 * @internal
 */
export interface DocumentGroupInventoryReadOnlyProps extends DocumentGroupInventoryBaseProps {
  mode: 'readOnly'
}

/**
 * @internal
 */
export type DocumentGroupInventoryProps =
  | DocumentGroupInventoryManageProps
  | DocumentGroupInventoryReadOnlyProps

/**
 * @internal
 */
export interface DocumentGroupInventoryHandle {
  inventory: ActorRefFromLogic<typeof documentGroupInventoryMachine>
}

/**
 * Whether the Create variant form's drafts option creates the published variant: a live-edit
 * document, or any document in a workspace with drafts off, has no draft to create. The form and the
 * create actor both read this, so the option's label and what it creates cannot disagree.
 *
 * @internal
 */
export function createsPublishedVariant(
  liveEdit: boolean | undefined,
  draftsEnabled: boolean,
): boolean {
  return Boolean(liveEdit) || !draftsEnabled
}

/**
 * @internal
 */
export function DocumentGroupInventory(
  props: DocumentGroupInventoryProps & RefAttributes<DocumentGroupInventoryHandle | null>,
) {
  const {ref, documentId, documentType, location, selectedId = documentId, onSelect} = props
  const readOnly = props.mode === 'readOnly'

  // Read the manage-only props into locals
  const portalElementName = props.mode === 'readOnly' ? undefined : props.portalElementName
  const perspectiveList = props.mode === 'readOnly' ? undefined : props.perspectiveList
  const referringDocuments$ = props.mode === 'readOnly' ? undefined : props.referringDocuments$
  const components = props.mode === 'readOnly' ? undefined : props.components
  const createVariantId = props.mode === 'readOnly' ? undefined : props.createVariantId
  const onCreateVariantClose = props.mode === 'readOnly' ? undefined : props.onCreateVariantClose
  const createVariantSecondary =
    props.mode === 'readOnly' ? false : Boolean(props.createVariantSecondary)

  const {beta, document: documentConfig} = useWorkspace()
  const variantsEnabled = beta?.variants?.enabled
  const draftsEnabled = documentConfig.drafts.enabled
  const {t} = useTranslation(studioLocaleNamespace)
  const client = useClient(DEFAULT_STUDIO_CLIENT_OPTIONS)
  const schema = useSchema().get(documentType)
  const versionState = useDocumentVersionsObservable({documentId})
  const {state$: releases} = useReleasesStore()
  const {state$: agentBundles} = useAgentBundlesStore()
  const {state$: variants} = useVariantsStore()

  const filterStringEvent = useMemo(() => new Subject<ChangeEvent<HTMLInputElement>>(), [])
  const {feedbackDialogOpened} = useFeedbackTelemetry()
  const telemetry = useTelemetry()
  const setVariant = useSetVariant()
  const {createVariantDocument} = useVariantDocumentOperations()

  const handleSelect = (document: VersionInfoDocumentStub) => {
    telemetry.log(DocumentGroupInventoryVersionSelected, {
      location,
      ...getInventoryVersionTelemetry(document),
    })
    onSelect(document)
  }

  const filterString = useMemo(
    () =>
      filterStringEvent.pipe(
        map((event) => event.target.value),
        debounceTime(150),
        map((value) => value.trim()),
        map((value) => (value.length > 1 ? value : undefined)),
        startWith(undefined),
      ),
    [filterStringEvent],
  )

  const inventoryMachine = useMemo(
    () =>
      documentGroupInventoryMachine.provide({
        actors: {
          meta: fromObservable(() =>
            combineLatest({versionState, releases, variants, agentBundles}),
          ),
        },
        actions: {
          onFeedbackBegin: feedbackDialogOpened,
        },
      }),
    [versionState, releases, variants, agentBundles, feedbackDialogOpened],
  )

  const inventoryRef = useActorRef(inventoryMachine, {
    input: {
      t,
      variantsEnabled,
      readOnly,
      selectionMachine: useMemo(
        () =>
          selectionMachine.provide({
            actors: {
              filterString: fromObservable(() => filterString),
            },
          }),
        [filterString],
      ),
      // Read-only mode passes the machines unprovided: their actors are
      // unreachable, because the guards refuse every event that would invoke
      // them, so there is nothing for the caller to wire up.
      deletionMachine: useMemo(
        () =>
          typeof referringDocuments$ === 'undefined'
            ? deletionMachine
            : deletionMachine.provide({
                actors: {
                  referringDocuments: fromObservable(() => referringDocuments$),
                  deleteVariants: fromPromise(({input, signal}) => {
                    return input.ids
                      .reduce(
                        (pendingTransaction, id) => pendingTransaction.delete(id),
                        client.transaction(),
                      )
                      .commit({
                        tag: 'document.delete',
                        skipCrossDatasetReferenceValidation: true,
                        signal,
                      })
                  }),
                },
              }),
        [referringDocuments$, client],
      ),
      variantCreationMachine: useMemo(
        () =>
          readOnly
            ? variantCreationMachine
            : variantCreationMachine.provide({
                actors: {
                  variants: fromObservable(() => variants),
                  releases: fromObservable(() => releases),
                  createVariant: fromPromise(async ({input, signal}) => {
                    const baseBundle: VariantCreationBundle =
                      typeof input.bundle === 'string'
                        ? {type: 'drafts'}
                        : {type: 'release', releaseId: input.bundle._id}

                    // The drafts option creates the variant-of-published when there is no draft to
                    // create (the form labels it Published). Release bundles still target the release.
                    const targetsPublished =
                      createsPublishedVariant(schema?.liveEdit, draftsEnabled) &&
                      input.bundle === ('drafts' satisfies SystemBundle)
                    const createPerspective = targetsPublished ? 'published' : input.bundle

                    // With drafts off there is no drafts perspective to select (it would read as a
                    // release id); live-edit keeps the drafts perspective, which shows published.
                    const perspective =
                      targetsPublished && !draftsEnabled
                        ? 'published'
                        : typeof input.bundle === 'string'
                          ? input.bundle
                          : getReleaseIdFromReleaseDocumentId(input.bundle._id)

                    const readVersions = async () => {
                      const versionSnapshot = await firstValueFrom(
                        versionState.pipe(
                          filter(({loading}) => !loading),
                          timeout({first: 30_000}),
                        ),
                      )

                      if (versionSnapshot.error) {
                        throw versionSnapshot.error instanceof Error
                          ? versionSnapshot.error
                          : new Error('Failed to load document versions')
                      }
                      return versionSnapshot.versions
                    }

                    const variantDefinition = input.variantDefinition

                    // Without a picked version, the variant starts from the version the studio
                    // falls back to for the selected variant and bundle.
                    const baseDocument =
                      typeof input.baseId === 'string'
                        ? {_id: input.baseId}
                        : getVariantBaseVersion({
                            variantId: variantDefinition._id,
                            bundle: baseBundle,
                            versions: await readVersions(),
                          })

                    if (typeof baseDocument === 'undefined') {
                      // The document has no version at all, so the variant starts empty.
                      await createVariantDocument({
                        documentGroupId: getPublishedId(documentId),
                        document: {
                          _type: documentType,
                        },
                        variant: variantDefinition,
                        selectedPerspective: createPerspective,
                        signal,
                        location: 'document_group_inventory',
                      })
                    } else {
                      await createVariantDocument({
                        documentGroupId: getPublishedId(documentId),
                        baseId: baseDocument._id,
                        variant: variantDefinition,
                        selectedPerspective: createPerspective,
                        signal,
                        location: 'document_group_inventory',
                      })
                    }
                    telemetry.log(DocumentGroupInventoryVersionCreated, {
                      action: 'create_variant',
                      isVariant: true,
                    })

                    // TODO: Would this be better encapsulated as a machine effect?
                    setVariant({
                      variantId: variantDefinition._id,
                      perspective,
                    })
                  }),
                },
              }),
        [
          readOnly,
          variants,
          releases,
          createVariantDocument,
          setVariant,
          documentType,
          documentId,
          schema,
          telemetry,
          versionState,
          draftsEnabled,
        ],
      ),
    },
  })

  const selectionRef = useSelector(inventoryRef, ({context}) => context.selectionRef)
  const deletionRef = useSelector(inventoryRef, ({context}) => context.deletionRef)
  const variantCreationRef = useSelector(inventoryRef, ({context}) => context.variantCreationRef)

  useImperativeHandle(ref, () => ({inventory: inventoryRef}), [inventoryRef])

  const isDeletionActive = useSelector(deletionRef, (snapshot) => snapshot.matches('active'))
  const isFeedbackActive = useSelector(inventoryRef, (snapshot) => snapshot.matches('feedback'))

  const isVariantCreationActive = useSelector(inventoryRef, (snapshot) =>
    snapshot.matches('creatingVariant'),
  )

  const isVariantCreationPending = useSelector(variantCreationRef, (snapshot) =>
    snapshot.matches({active: 'creating'}),
  )

  const isCreateVariantOpen = isVariantCreationActive || isVariantCreationPending

  useCreateVariantRequest({
    variantCreationRef,
    variantId: createVariantId,
    onClose: onCreateVariantClose,
  })

  const titleDocument = useMemo(
    () => ({_id: documentId, _type: documentType}),
    [documentId, documentType],
  )

  const sets = useSelector(inventoryRef, ({context}) => context.sets)

  return (
    <>
      <Container data-testid={readOnly ? 'document-group-picker' : 'document-group-inventory'}>
        {isCreateVariantOpen ? (
          <CreateVariant
            focusCreate={typeof createVariantId !== 'undefined'}
            variantCreationRef={variantCreationRef}
            sets={sets}
            documentTitle={components && <components.DocTitle document={titleDocument} />}
            targetsPublished={createsPublishedVariant(schema?.liveEdit, draftsEnabled)}
          />
        ) : (
          !readOnly && (
            <InventoryHeader
              selectionRef={selectionRef}
              deletionRef={deletionRef}
              variantCreationRef={variantCreationRef}
              components={components}
              createVariantSecondary={createVariantSecondary}
            />
          )
        )}
        <Body>
          {schema && (
            <Select
              machine={selectionRef}
              inventoryRef={inventoryRef}
              selectedId={selectedId}
              documentType={documentType}
              readOnly={readOnly}
              perspectiveList={perspectiveList}
              onSelect={handleSelect}
            />
          )}
        </Body>
      </Container>
      {isDeletionActive &&
        typeof portalElementName !== 'undefined' &&
        typeof components !== 'undefined' && (
          <ConfirmDeleteDialog
            documentId={documentId}
            documentType={documentType}
            deletionRef={deletionRef}
            selectionRef={selectionRef}
            portalElementName={portalElementName}
            components={components}
          />
        )}
      {isFeedbackActive && (
        <StudioFeedbackDialog
          dsn={STUDIO_DSN}
          feedbackVersion="1"
          source="document-group-inventory"
          onClose={() => inventoryRef.send({type: 'feedback.end'})}
          sentimentLabel={t('document-group-inventory.feedback.sentiment-label')}
        />
      )}
    </>
  )
}

const Select: ComponentType<{
  machine: ActorRefFromLogic<typeof selectionMachine>
  inventoryRef: ActorRefFromLogic<typeof documentGroupInventoryMachine>
  selectedId: string
  documentType: string
  onSelect: (document: VersionInfoDocumentStub) => void
  readOnly: boolean
  /** Absent in read-only mode, where the version context menu is not rendered. */
  perspectiveList: DocumentGroupInventoryPerspectiveList | undefined
}> = ({machine, inventoryRef, selectedId, documentType, onSelect, readOnly, perspectiveList}) => {
  const sets = useSelector(inventoryRef, ({context}) => context.sets)
  const variantsEnabled = useSelector(inventoryRef, ({context}) => context.variantsEnabled)
  const perspective = usePerspective()

  const documentVersions = sets.flatMap((set) => set.variants.map(({document}) => document))

  const servedVersion = readOnly
    ? undefined
    : resolveServedVersion({
        perspective,
        variantsEnabled: variantsEnabled ?? false,
        versions: documentVersions,
      })

  const selectedIds = useSelector(machine, ({context}) => context.selectedIds)
  const isLocked = useSelector(machine, (snapshot) => snapshot.matches('locked'))

  const hasFilterString = useSelector(
    machine,
    ({context}) => typeof context.filterString !== 'undefined',
  )

  const filterMatchingVariantIds = useSelector(
    machine,
    ({context}) => context.filterMatchingVariantIds,
  )

  return (
    <>
      {sets.map((set) => {
        const variantIds = set.variants.map(({id}) => id)

        return (
          <DocumentGroupSet
            key={set.key}
            name={set.name}
            // The single set shown while Content Variants is off has no bundle, and its name
            // already carries the count.
            count={set.bundle ? set.variants.length : undefined}
            bundle={set.bundle}
            readOnly={readOnly}
            locked={isLocked}
            selectedIds={selectedIds}
            checked={variantIds.length !== 0 && variantIds.every((id) => selectedIds.has(id))}
            onCheckedChange={(checked) =>
              machine.send({
                type: checked ? 'selection.addMany' : 'selection.removeMany',
                variantIds,
              })
            }
          >
            {set.variants
              .filter(({id}) => !hasFilterString || filterMatchingVariantIds.has(id))
              // The version context menu is a hook, so the two rows have to be
              // separate components rather than one row that skips the actions.
              .map((variant) =>
                readOnly ? (
                  <ReadOnlyVariantRow
                    key={variant.id}
                    variant={variant}
                    documentVersions={documentVersions}
                    inventoryRef={inventoryRef}
                    onSelect={onSelect}
                    isSelected={selectedId === variant.id}
                  />
                ) : (
                  <ManagedVariantRow
                    key={variant.id}
                    variant={variant}
                    documentVersions={documentVersions}
                    machine={machine}
                    inventoryRef={inventoryRef}
                    documentType={documentType}
                    onSelect={onSelect}
                    isSelected={selectedId === variant.id}
                    servedStatus={
                      servedVersion?.id === variant.id ? servedVersion.status : undefined
                    }
                    perspectiveList={perspectiveList}
                  />
                ),
              )}
          </DocumentGroupSet>
        )
      })}
    </>
  )
}

/**
 * A version row with no actions attached: the primary action reports the pick
 * to the consumer and nothing else is offered.
 */
const ReadOnlyVariantRow: ComponentType<{
  variant: Variant
  documentVersions: VersionInfoDocumentStub[]
  inventoryRef: ActorRefFromLogic<typeof documentGroupInventoryMachine>
  onSelect: (document: VersionInfoDocumentStub) => void
  isSelected: boolean
}> = ({variant, documentVersions, inventoryRef, onSelect, isSelected}) => {
  const releases = useSelector(inventoryRef, ({context}) => context.releases)

  return (
    <DocumentGroupEntry
      variant={variant}
      releases={releases}
      documentVersions={documentVersions}
      isSelected={isSelected}
      onPrimaryAction={() => onSelect(variant.document)}
    />
  )
}

const ManagedVariantRow: ComponentType<{
  variant: Variant
  documentVersions: VersionInfoDocumentStub[]
  machine: ActorRefFromLogic<typeof selectionMachine>
  inventoryRef: ActorRefFromLogic<typeof documentGroupInventoryMachine>
  documentType: string
  onSelect: (document: VersionInfoDocumentStub) => void
  isSelected: boolean
  servedStatus: ServedStatus | undefined
  /**
   * Always supplied by manage mode, where this row is rendered. Optional only
   * so the caller can pick the row by mode rather than by prop presence.
   */
  perspectiveList: DocumentGroupInventoryPerspectiveList | undefined
}> = ({
  variant,
  documentVersions,
  machine,
  inventoryRef,
  documentType,
  onSelect,
  isSelected,
  servedStatus,
  perspectiveList,
}) => {
  const releasesToolAvailable = useReleasesToolAvailable()
  const {loading: releasesLoading} = useActiveReleases()
  // Derived from `_system` rather than the id, because `_system` is authoritative: it
  // distinguishes a variant-scoped draft (`versions.<scope>.<id>` with `bundleId: 'drafts'`)
  // from a release version, which the id alone cannot.
  const {document} = variant
  const versionId = document._id
  const documentGroupId = document._system.group._ref
  const isPublishedVersion = !document._system.bundleId
  const isDraftVersion = document._system.bundleId === 'drafts'
  const bundleId = isPublishedVersion
    ? 'published'
    : isDraftVersion
      ? 'draft'
      : (document._system.bundleId ?? '')

  const isLocked = useSelector(machine, (snapshot) => snapshot.matches('locked'))
  const selectedIds = useSelector(machine, ({context}) => context.selectedIds)
  const releases = useSelector(inventoryRef, ({context}) => context.releases)

  const clearScheduledDraftPerspective = perspectiveList?.clearScheduledDraftPerspective
  const telemetry = useTelemetry()
  const variantId = getDocumentVersionVariantId(document)

  const handleCopyToDraftsComplete = () => {
    telemetry.log(DocumentGroupInventoryVersionCreated, {
      action: 'copy_to_drafts',
      isVariant: variantId !== undefined,
    })
    clearScheduledDraftPerspective?.()
  }

  const handleAddVersionComplete = () => {
    telemetry.log(DocumentGroupInventoryVersionCreated, {
      action: 'add_to_release',
      isVariant: variantId !== undefined,
    })
  }

  const release = resolveVariantRelease(variant, releases)

  const pendingReleases = useVariantPendingReleases({
    documentId: documentGroupId,
    variantId,
  })

  const {
    contextMenu,
    handleContextMenu,
    popoverRef,
    referenceElement,
    setReferenceElement,
    dialogState,
    closeDialog,
    openDiscardDialog,
    openCreateReleaseDialog,
    handleCopyToDrafts,
    handleAddVersion,
    isScheduledDraft,
    scheduledDraftMenuActions,
    sourceReleasePerspective,
  } = useVersionContextMenu({
    documentGroupId,
    documentVersionInfoStub: document,
    documentType,
    disabled: isLocked,
    onCopyToDraftsComplete: handleCopyToDraftsComplete,
    onAddVersionComplete: handleAddVersionComplete,
  })

  const contextMenuHandler = isLocked || !releasesToolAvailable ? undefined : handleContextMenu

  return (
    <>
      <DocumentGroupEntry
        variant={variant}
        releases={releases}
        documentVersions={documentVersions}
        isSelected={isSelected}
        servedStatus={servedStatus}
        primaryActionRef={setReferenceElement}
        onContextMenu={contextMenuHandler}
        onPrimaryAction={() => onSelect(document)}
        leading={
          <VariantCheckbox
            data-visible={selectedIds.size !== 0}
            checked={selectedIds.has(variant.id)}
            readOnly={isLocked}
            onChange={() => {
              machine.send({
                type: 'selection.toggle',
                variantId: variant.id,
              })
            }}
          />
        }
      />
      <VersionContextMenuPopover
        releaseLinkLocation="document_inspector"
        contextMenu={contextMenu}
        popoverRef={popoverRef}
        referenceElement={referenceElement}
        documentGroupId={documentGroupId}
        documentType={documentType}
        bundleId={bundleId}
        releases={pendingReleases}
        releasesLoading={releasesLoading}
        versionId={versionId}
        onDiscard={openDiscardDialog}
        onCreateRelease={openCreateReleaseDialog}
        onCopyToDrafts={handleCopyToDrafts}
        onCreateVersion={handleAddVersion}
        disabled={isLocked}
        release={release}
        isScheduledDraft={isScheduledDraft}
        scheduledDraftMenuActions={scheduledDraftMenuActions}
        isDiscardable={false}
      />
      <VersionContextMenuDialogs
        dialogState={dialogState}
        onClose={closeDialog}
        versionId={versionId}
        documentType={documentType}
        title={variant.name}
        sourceReleasePerspective={sourceReleasePerspective}
        onCreateVersion={handleAddVersion}
        onCopyToDrafts={handleCopyToDrafts}
        scheduledDraftDialogs={isScheduledDraft && scheduledDraftMenuActions.dialogs}
      />
    </>
  )
}
