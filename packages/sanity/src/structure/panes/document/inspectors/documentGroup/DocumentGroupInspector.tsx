import {useMemo, useState} from 'react'
import {
  DEFAULT_STUDIO_CLIENT_OPTIONS,
  DocumentGroupInventory,
  type DocumentGroupInventoryComponents,
  DocumentGroupInventoryFeedbackAction,
  type DocumentGroupInventoryHandle,
  type DocumentInspectorProps,
  getDocumentVersionVariantId,
  getReleaseIdFromReleaseDocumentId,
  isGoingToUnpublish,
  readVersionType,
  useClient,
  useDocumentStore,
  useSetVariant,
  useTranslation,
  useWorkspace,
  type VersionInfoDocumentStub,
} from 'sanity'
import {Flex} from 'ui5'

import {ReferencePreviewLink} from '../../../../components/confirmDeleteDialog/ReferencePreviewLink'
import {referringDocuments} from '../../../../components/confirmDeleteDialog/useReferringDocuments'
import {VersionsPreviewList} from '../../../../components/confirmDeleteDialog/VersionsPreviewList'
import {DocTitle} from '../../../../components/DocTitle'
import {usePaneLayout} from '../../../../components/pane/usePaneLayout'
import {usePaneRouter} from '../../../../components/paneRouter/usePaneRouter'
import {DOCUMENT_PANEL_PORTAL_ELEMENT} from '../../../../constants'
import {useDocumentPerspectiveList} from '../../../../hooks/useDocumentPerspectiveList'
import {structureLocaleNamespace} from '../../../../i18n'
import {DocumentInspectorHeader} from '../../documentInspector/DocumentInspectorHeader'
import {useDocumentPane} from '../../useDocumentPane'
import {CompareVersionsAction} from './CompareVersionsAction'
import {documentGroupInventoryContainer} from './DocumentGroupInspector.css'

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
  const {displayed, editState} = useDocumentPane()
  const {collapsed: layoutCollapsed} = usePaneLayout()

  const perspectiveList = useDocumentPerspectiveList()
  const client = useClient(DEFAULT_STUDIO_CLIENT_OPTIONS)
  const documentStore = useDocumentStore()
  // Link strengths (an extra read of the referring documents) are an open beta feature: the
  // inventory can be on without Content Variants, and then it stays as it was
  const variantsEnabled = Boolean(useWorkspace().beta?.variants?.enabled)
  const referringDocuments$ = useMemo(
    () =>
      referringDocuments({
        documentId,
        versionedClient: client,
        documentStore,
        withReferenceStrength: variantsEnabled,
      }),
    [documentId, client, documentStore, variantsEnabled],
  )

  const setVariant = useSetVariant()
  const paneRouter = usePaneRouter()

  // Once the last version is gone there is no document left to show: close the pane, as the
  // document menu's delete does, rather than leave an empty, editable form behind.
  // With Content Variants off the pane stays open, as on main.
  function handleAllVersionsDeleted() {
    paneRouter.closeCurrentAndAfter()
  }

  const [inventory, setInventory] = useState<DocumentGroupInventoryHandle | null>(null)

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

  return (
    <Flex flexDirection="column" height="100%" overflow="hidden">
      <DocumentInspectorHeader
        actions={
          inventory && <DocumentGroupInventoryFeedbackAction inventory={inventory.inventory} />
        }
        as="header"
        closeButtonLabel={structureT('document-inspector.error.close-button.aria-label')}
        flex="none"
        onClose={onClose}
        title={t('document-group-inventory.action.manage-versions')}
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
            documentType={documentType}
            portalElementName={DOCUMENT_PANEL_PORTAL_ELEMENT}
            perspectiveList={perspectiveList}
            referringDocuments$={referringDocuments$}
            components={documentGroupInventoryComponents}
            onSelect={selectDocumentGroupVariant}
            onAllVersionsDeleted={variantsEnabled ? handleAllVersionsDeleted : undefined}
          />
        )}
      </div>
    </Flex>
  )
}
