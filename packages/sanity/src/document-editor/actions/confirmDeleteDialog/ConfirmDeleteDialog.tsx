import {type ComponentType, useCallback, useId, useMemo} from 'react'
import {useTranslation} from 'sanity/i18n'
import {Box, Flex} from 'ui5'

import {LoadingBlock} from '../../../core/components/loadingBlock/LoadingBlock'
import {documentEditorLocaleNamespace} from '../../../core/i18n/localeNamespaces'
import {useDocumentVersions} from '../../../core/releases/hooks/useDocumentVersions'
import {getPublishedId} from '../../../core/util/draftUtils'
import {Dialog} from '../../../ui-components/dialog/Dialog'
import {type DocumentEditorDocumentPreviewProps} from '../../host'
import {DocTitle} from '../DocTitle'
import {dialogBody, loadingContainer} from './ConfirmDeleteDialog.css'
import {ConfirmDeleteDialogBody} from './ConfirmDeleteDialogBody'
import {useReferringDocuments} from './useReferringDocuments'

/**
 * The reference counts known at the point a delete is confirmed, surfaced so
 * callers can record telemetry about how heavily referenced a document was.
 *
 * @internal
 */
export interface DeleteReferenceCounts {
  totalReferenceCount: number
  internalReferenceCount: number
  crossDatasetReferenceCount: number
}

/** @hidden @alpha */
export interface ConfirmDeleteDialogProps {
  /**
   * Incoming document ID used to find other referencing documents. This
   * field respects draft IDs (e.g. if you pass in a published ID when one
   * doesn't exist the document title may not show up).
   */
  id: string
  /**
   * The schema typename of the incoming document
   */
  type: string
  /**
   * The name of the action being done. (e.g. the `'unpublish'` action requires
   * the same document deletion confirmation).
   */
  action?: 'delete' | 'unpublish'
  /**
   * When `false`, skips loading incoming references and shows a simple
   * confirmation. Used when unpublishing a published content variant — refs
   * always target the base published id, not the variant id.
   */
  checkIncomingReferences?: boolean
  onCancel: () => void
  onConfirm: (versions: string[], referenceCounts: DeleteReferenceCounts) => void
}

/**
 * The props of the editor's delete dialog: the public props, and the preview that renders the
 * documents referring to the one being deleted, which the tool that renders the dialog provides.
 *
 * @internal
 */
export interface DocumentEditorConfirmDeleteDialogProps extends ConfirmDeleteDialogProps {
  DocumentPreview: ComponentType<DocumentEditorDocumentPreviewProps>
}

/**
 * A confirmation dialog used to prevent unwanted document deletes. Loads all
 * the referencing internal and cross-data references prior to showing the
 * delete button.
 *
 * @internal
 */
export function ConfirmDeleteDialog({
  id,
  type,
  action = 'delete',
  checkIncomingReferences = true,
  onCancel,
  onConfirm,
  DocumentPreview,
}: DocumentEditorConfirmDeleteDialogProps) {
  const {t} = useTranslation(documentEditorLocaleNamespace)
  const dialogId = `deletion-confirmation-${useId()}`
  const {
    internalReferences,
    crossDatasetReferences,
    isLoading,
    totalCount,
    projectIds,
    datasetNames,
    hasUnknownDatasetNames,
  } = useReferringDocuments(id, {enabled: checkIncomingReferences})
  const documentTitle = <DocTitle document={useMemo(() => ({_id: id, _type: type}), [id, type])} />
  const {data: documentVersions, loading: versionsLoading} = useDocumentVersions({
    documentId: getPublishedId(id),
  })
  // Wait for the version count too, so the button copy doesn't flash from
  // "Delete all versions" to "Delete document" while the count loads. If incoming
  // references are disabled, show the confirm button immediately.
  const showConfirmButton = !checkIncomingReferences || (!isLoading && !versionsLoading)

  const handleConfirm = useCallback(() => {
    onConfirm(documentVersions, {
      totalReferenceCount: totalCount,
      internalReferenceCount: internalReferences?.totalCount ?? 0,
      crossDatasetReferenceCount: crossDatasetReferences?.totalCount ?? 0,
    })
  }, [onConfirm, documentVersions, totalCount, internalReferences, crossDatasetReferences])

  return (
    <Dialog
      width={1}
      id={dialogId}
      header={t('confirm-delete-dialog.header.text', {context: action})}
      footer={{
        cancelButton: {
          onClick: onCancel,
          text: t('confirm-delete-dialog.cancel-button.text'),
        },
        confirmButton: showConfirmButton
          ? {
              text:
                totalCount > 0
                  ? t('confirm-delete-dialog.confirm-anyway-button.text', {
                      context: action,
                      count: documentVersions.length,
                    })
                  : t('confirm-delete-dialog.confirm-button.text', {
                      context: action,
                      count: documentVersions.length,
                    }),
              onClick: handleConfirm,
            }
          : undefined,
      }}
      onClose={onCancel}
      onClickOutside={onCancel}
    >
      <Box className={dialogBody}>
        {crossDatasetReferences && internalReferences && !isLoading && !versionsLoading ? (
          <ConfirmDeleteDialogBody
            crossDatasetReferences={crossDatasetReferences}
            internalReferences={internalReferences}
            documentTitle={documentTitle}
            isLoading={isLoading}
            totalCount={totalCount}
            action={action}
            projectIds={projectIds}
            datasetNames={datasetNames}
            hasUnknownDatasetNames={hasUnknownDatasetNames}
            onReferenceLinkClick={onCancel}
            documentId={id}
            documentType={type}
            documentVersions={documentVersions}
            DocumentPreview={DocumentPreview}
          />
        ) : (
          <Flex
            alignItems="center"
            flexDirection="column"
            justifyContent="center"
            className={loadingContainer}
            data-testid="loading-container"
          >
            <LoadingBlock showText title={t('confirm-delete-dialog.loading.text')} />
          </Flex>
        )}
      </Box>
    </Dialog>
  )
}
