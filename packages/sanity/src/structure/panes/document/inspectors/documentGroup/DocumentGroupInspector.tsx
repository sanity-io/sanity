import {DocumentsIcon} from '@sanity/icons/Documents'
import {useEffect, useMemo, useRef, useState} from 'react'
import {
  type DocumentInspectorProps,
  type EditStateFor,
  getDraftId,
  getPublishedId,
  type TargetDocumentState,
  useClient,
  usePerspective,
  useWorkspace,
} from 'sanity'
import {useTranslation} from 'sanity/i18n'
import {useRouter} from 'sanity/router'
import {Flex} from 'ui5'

import {
  DocumentGroupInventory,
  type DocumentGroupInventoryHandle,
} from '../../../../../core/documentGroupInventory/components/DocumentGroupInventory'
import {DocumentGroupInventoryFeedbackAction} from '../../../../../core/documentGroupInventory/components/DocumentGroupInventoryFeedbackAction'
import {type DocumentGroupInventoryComponents} from '../../../../../core/documentGroupInventory/types'
import {getDefaultVariant} from '../../../../../core/perspective/getDefaultVariant'
import {useSetVariant} from '../../../../../core/perspective/useSetVariant'
import {type VersionInfoDocumentStub} from '../../../../../core/releases/store/types'
import {getReleaseIdFromReleaseDocumentId} from '../../../../../core/releases/util/getReleaseIdFromReleaseDocumentId'
import {isGoingToUnpublish} from '../../../../../core/releases/util/isGoingToUnpublish'
import {useDocumentStore} from '../../../../../core/store/datastores'
import {DEFAULT_STUDIO_CLIENT_OPTIONS} from '../../../../../core/studioClient'
import {getDocumentVersionVariantId} from '../../../../../core/util/getDocumentVersionVariant'
import {readVersionType} from '../../../../../core/util/versionsUtils'
import {ReferencePreviewLink} from '../../../../components/confirmDeleteDialog/ReferencePreviewLink'
import {referringDocuments} from '../../../../components/confirmDeleteDialog/useReferringDocuments'
import {VersionsPreviewList} from '../../../../components/confirmDeleteDialog/VersionsPreviewList'
import {DocTitle} from '../../../../components/DocTitle'
import {usePaneLayout} from '../../../../components/pane/usePaneLayout'
import {usePaneRouter} from '../../../../components/paneRouter/usePaneRouter'
import {DOCUMENT_PANEL_PORTAL_ELEMENT} from '../../../../constants'
import {useDocumentPerspectiveList} from '../../../../hooks/useDocumentPerspectiveList'
import {usePerspectiveNavigator} from '../../../../hooks/usePerspectiveNavigator'
import {structureLocaleNamespace} from '../../../../i18n'
import {CREATE_VARIANT_PARAM, CREATE_VARIANT_UNPICKED, EMPTY_PARAMS} from '../../constants'
import {DocumentInspectorHeader} from '../../documentInspector/DocumentInspectorHeader'
import {useDocumentPane} from '../../useDocumentPane'
import {CompareVersionsAction} from './CompareVersionsAction'
import {documentGroupInventoryContainer} from './DocumentGroupInspector.css'
import {isAddToReleaseShown} from './isAddToReleaseShown'

const documentGroupInventoryComponents: DocumentGroupInventoryComponents = {
  DocTitle,
  ReferencePreviewLink,
  VersionsPreviewList,
  CompareVersionsAction,
}

export function DocumentGroupInspector(props: DocumentInspectorProps): React.JSX.Element {
  const {documentId, documentType, onClose} = props
  const {t} = useTranslation()
  const {t: structureT} = useTranslation(structureLocaleNamespace)
  const {displayed, editState, ready, targetDocumentState} = useDocumentPane()
  const {selectedPerspective, selectedVariantNames} = usePerspective()
  const {collapsed: layoutCollapsed} = usePaneLayout()

  const perspectiveList = useDocumentPerspectiveList()
  const client = useClient(DEFAULT_STUDIO_CLIENT_OPTIONS)
  const documentStore = useDocumentStore()
  const referringDocuments$ = useMemo(
    () => referringDocuments({documentId, versionedClient: client, documentStore}),
    [documentId, client, documentStore],
  )

  const {setVariant} = usePerspectiveNavigator()
  const paneRouter = usePaneRouter()

  // Once the last version is gone there is no document left to show: close the pane, as the
  // document menu's delete does, rather than leave an empty, editable form behind.
  function handleAllVersionsDeleted() {
    paneRouter.closeCurrentAndAfter()
  }

  const [inventory, setInventory] = useState<DocumentGroupInventoryHandle | null>(null)

  // `createVariant=<variant id>` (see CREATE_VARIANT_PARAM) opens the Create variant form for that
  // variant. Once the form closes, the param goes, replacing the history entry rather than adding
  // one, so Back does not open the form again.
  const {params = EMPTY_PARAMS, createPathWithParams} = usePaneRouter()
  const {navigateUrl} = useRouter()
  const createVariantParam = params[CREATE_VARIANT_PARAM] || undefined
  // `new` asks for the form with no variant picked: an empty variant id opens it that way
  const createVariantId = createVariantParam === CREATE_VARIANT_UNPICKED ? '' : createVariantParam
  const latestPaneRouter = useRef({params, createPathWithParams, navigateUrl})
  useEffect(() => {
    latestPaneRouter.current = {params, createPathWithParams, navigateUrl}
  })
  const clearCreateVariantParam = () => {
    const latest = latestPaneRouter.current
    if (!latest.params[CREATE_VARIANT_PARAM]) return
    latest.navigateUrl({
      path: latest.createPathWithParams({...latest.params, [CREATE_VARIANT_PARAM]: undefined}),
      replace: true,
    })
  }
  // A closed form clears the param in an effect, after React has committed the update the close
  // came with. Creating a variant switches the pane to it in the same update, so the param is
  // cleared from the router state after that switch, never from the one before it.
  const [createVariantCloses, setCreateVariantCloses] = useState(0)
  const handledCreateVariantCloses = useRef(0)
  const handleCreateVariantClose = () => setCreateVariantCloses((count) => count + 1)
  useEffect(() => {
    if (createVariantCloses === handledCreateVariantCloses.current) return
    handledCreateVariantCloses.current = createVariantCloses
    clearCreateVariantParam()
  })
  // Manage versions closed while the form was open: no variant switch to wait for, so the param
  // goes straight away (the inspector is unmounting, and its effects will not run again).
  const handleCreateVariantAbandon = clearCreateVariantParam

  // One filled button per view: while the pane's banner shows Add to release, that is the filled
  // button, and the inventory's Create variant steps down to a secondary one.
  const createVariantSecondary = isAddToReleaseShown({
    selectedPerspective,
    targetDocumentState,
    displayedId: displayed?._id,
    ready,
    editState,
    historyVersion: params.historyVersion,
  })

  // Picking a version in the inventory switches the pane to it.
  function selectDocumentGroupVariant(document: VersionInfoDocumentStub) {
    let bundle

    switch (readVersionType(document)) {
      case 'release':
        bundle = getReleaseIdFromReleaseDocumentId(document._system.release?._ref ?? '')
        break
      case 'published':
        bundle = 'published'
        break
      case 'draft':
        bundle = 'drafts'
        break
      case 'agent':
        bundle = document._system.bundleId
    }

    const variantId = getDocumentVersionVariantId(document)

    setVariant({variantId, perspective: bundle})
  }

  // When a document is designated to be unpublished in a release, the published
  // document is displayed instead. The document group inventory must always reflect
  // the intended document id.
  const targetDocumentId =
    editState?.version && isGoingToUnpublish(editState?.version)
      ? editState.version._id
      : displayed?._id

  const variantsEnabled = useWorkspace().beta?.variants?.enabled === true
  const variantSelected = Boolean(getDefaultVariant(selectedVariantNames))
  // In Drafts, a draft the first edit will create shows in the inventory as a ghost row, marked open
  const pendingDraft = getPendingDraft({
    targetDocumentState,
    variantSelected,
    draftsSelected: selectedPerspective === 'drafts',
    editState,
    documentId,
    // Without Content Variants there is no Default: the ghost row is the draft, named as Drafts are
    defaultName: variantsEnabled ? t('document-group.base-variant') : t('release.chip.draft'),
  })
  const selectedId =
    pendingDraft?.id ??
    getSelectedVersionId({
      targetDocumentState,
      variantSelected,
      targetDocumentId,
    })

  return (
    <Flex flexDirection="column" height="100%" overflow="hidden">
      <DocumentInspectorHeader
        actions={
          inventory && <DocumentGroupInventoryFeedbackAction inventory={inventory.inventory} />
        }
        as="header"
        closeButtonLabel={structureT('document-inspector.error.close-button.aria-label')}
        flex="none"
        // The icon of the Manage versions button in the bottom bar
        icon={DocumentsIcon}
        onClose={onClose}
        title={t('document-group-inventory.panel-title')}
      />
      <div
        className={documentGroupInventoryContainer}
        data-testid="document-group-inspector-content"
        data-document-group-inventory-scroll={layoutCollapsed ? 'ancestor' : undefined}
      >
        {typeof targetDocumentId !== 'undefined' && (
          <DocumentGroupInventory
            // The inventory's machines read their input once, so they must be recreated when the
            // document changes.
            key={documentId}
            ref={setInventory}
            mode="manage"
            location="document_inspector"
            documentId={targetDocumentId}
            selectedId={selectedId}
            pendingDraft={pendingDraft}
            documentType={documentType}
            portalElementName={DOCUMENT_PANEL_PORTAL_ELEMENT}
            perspectiveList={perspectiveList}
            referringDocuments$={referringDocuments$}
            components={documentGroupInventoryComponents}
            onSelect={selectDocumentGroupVariant}
            createVariantId={createVariantId}
            onCreateVariantClose={handleCreateVariantClose}
            onCreateVariantAbandon={handleCreateVariantAbandon}
            createVariantSecondary={createVariantSecondary}
            onAllVersionsDeleted={handleAllVersionsDeleted}
          />
        )}
      </div>
    </Flex>
  )
}

/**
 * The draft the form is about to create, if any. In Drafts, when the open audience has no draft
 * yet, the form shows its published version and the first edit creates the draft: for a variant,
 * at the id the target state reserves (`creatableTarget`); for Default, at the document's draft
 * id. Live-edit documents have no drafts, so they never have one.
 */
function getPendingDraft({
  targetDocumentState,
  variantSelected,
  draftsSelected,
  editState,
  documentId,
  defaultName,
}: {
  targetDocumentState: TargetDocumentState
  variantSelected: boolean
  draftsSelected: boolean
  editState: EditStateFor | null
  documentId: string
  defaultName: string
}): {id: string; variantId?: string; name: string} | undefined {
  if (!draftsSelected) {
    return undefined
  }
  if (variantSelected) {
    if (targetDocumentState.status !== 'variant-missing' || !targetDocumentState.creatableTarget) {
      return undefined
    }
    const {variant, creatableTarget} = targetDocumentState
    return {
      id: creatableTarget.id,
      variantId: variant._id,
      name: variant.metadata?.title ?? variant.name ?? variant._id,
    }
  }
  if (
    !editState?.ready ||
    editState.liveEdit ||
    editState.draft ||
    editState.version ||
    !editState.published
  ) {
    return undefined
  }
  return {id: getDraftId(getPublishedId(documentId)), name: defaultName}
}

/**
 * The version the inventory marks as open. With a variant selected, the displayed document falls
 * back to the base pair while the variant target resolves, so it would briefly mark the Default
 * row. The resolved variant target is the source instead, and nothing is marked until it is known.
 */
function getSelectedVersionId({
  targetDocumentState,
  variantSelected,
  targetDocumentId,
}: {
  targetDocumentState: TargetDocumentState
  variantSelected: boolean
  targetDocumentId: string | undefined
}): string | null | undefined {
  if (!variantSelected) {
    return targetDocumentId
  }
  if (targetDocumentState.status === 'ready' && targetDocumentState.targetDocument) {
    return targetDocumentState.targetDocument._id
  }
  return null
}
