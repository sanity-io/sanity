import {TrashIcon} from '@sanity/icons/Trash'
import {useTelemetry} from '@sanity/telemetry/react'
import {useCallback, useMemo, useState} from 'react'
import {catchError, filter, firstValueFrom, map, of, timeout} from 'rxjs'
import {type DocumentActionComponent, useCurrentUser} from 'sanity'
import {useTranslation} from 'sanity/i18n'

import {InsufficientPermissionsMessage} from '../../core/components/InsufficientPermissionsMessage'
import {useDocumentOperation} from '../../core/hooks/useDocumentOperation'
import {getPairTarget, getTargetScopeId} from '../../core/hooks/useTargetDocumentState'
import {useDocumentVersionTypeSortedList} from '../../core/releases/hooks/useDocumentVersionTypeSortedList'
import {isReleaseScheduledOrScheduling} from '../../core/releases/util/util'
import {isAgentBundleName} from '../../core/store/agent/createAgentBundlesStore'
import {useDocumentStore} from '../../core/store/datastores'
import {useDocumentPairPermissions} from '../../core/store/grants/documentPairPermissions'
import {ConfirmDeleteDialog} from '../components/confirmDeleteDialog'
import {type DeleteReferenceCounts} from '../components/confirmDeleteDialog/ConfirmDeleteDialog'
import {structureLocaleNamespace} from '../i18n'
import {useDocumentPane} from '../panes/document/useDocumentPane'
import {DocumentDeleted} from './__telemetry__/documentActions.telemetry'

const DISABLED_REASON_TITLE_KEY = {
  NOTHING_TO_DELETE: 'action.delete.disabled.nothing-to-delete',
  NOT_READY: 'action.delete.disabled.not-ready',
  TARGET_NOT_FOUND: 'action.delete.disabled.target-not-found',
}

// operationEvents switchMaps per document, so a superseding operation drops the
// delete before it emits an outcome. The telemetry wait is bounded so its
// subscription is released when no outcome ever arrives.
const DELETE_OUTCOME_TIMEOUT = 30000

// React Compiler needs functions that are hooks to have the `use` prefix, pascal case are treated as a component, these are hooks even though they're confusingly named `DocumentActionComponent`
/** @internal */
export const useDeleteAction: DocumentActionComponent = ({id, type, draft}) => {
  const {targetDocumentState} = useDocumentPane()
  // The scope of the document targeted by the selected perspective (undefined when the target is
  // still resolving or the draft/published pair applies). While resolving, the action is disabled
  // below instead of silently operating on the base pair.
  const isTargetReady = targetDocumentState.status === 'ready'
  const scopeId = getTargetScopeId(targetDocumentState)
  const isAgentBundle = isAgentBundleName(scopeId)
  const {delete: deleteOp} = useDocumentOperation(id, type, getPairTarget(targetDocumentState))
  const [isDeleting, setIsDeleting] = useState(false)
  const [isConfirmDialogOpen, setConfirmDialogOpen] = useState(false)
  const documentStore = useDocumentStore()
  const telemetry = useTelemetry()

  const {t} = useTranslation(structureLocaleNamespace)

  const {sortedDocumentList} = useDocumentVersionTypeSortedList({documentId: id})
  const hasScheduledRelease = sortedDocumentList.some(isReleaseScheduledOrScheduling)

  const handleCancel = useCallback(() => {
    setConfirmDialogOpen(false)
  }, [])

  const handleConfirm = useCallback(
    (versions: string[], referenceCounts: DeleteReferenceCounts) => {
      const {
        totalReferenceCount: referenceCount,
        internalReferenceCount,
        crossDatasetReferenceCount,
      } = referenceCounts
      const referenceInfo = {
        documentId: id,
        referenceCount,
        internalReferenceCount,
        crossDatasetReferenceCount,
      }

      setConfirmDialogOpen(false)
      setIsDeleting(true)

      telemetry.log(DocumentDeleted, {...referenceInfo, stage: 'confirmed'})

      // Log the result without gating UI state on it. Subscribe before executing
      // so we don't miss the outcome.
      void firstValueFrom(
        documentStore.pair.operationEvents(id, type).pipe(
          filter((event) => event.op === 'delete'),
          map((event) => event.type),
          timeout({first: DELETE_OUTCOME_TIMEOUT}),
          catchError(() => of('dropped' as const)),
        ),
      ).then((outcome) => {
        if (outcome !== 'dropped') {
          telemetry.log(DocumentDeleted, {
            ...referenceInfo,
            stage: outcome === 'success' ? 'deleted' : 'failed',
          })
        }
      })

      deleteOp.execute(versions)
      setIsDeleting(false)
    },
    [deleteOp, documentStore.pair, id, telemetry, type],
  )

  const handle = useCallback(() => {
    setConfirmDialogOpen(true)
  }, [])

  const [permissions, isPermissionsLoading] = useDocumentPairPermissions({
    id,
    type,
    version: scopeId,
    permission: 'delete',
    listener: 'document',
  })

  const currentUser = useCurrentUser()

  return useMemo(() => {
    if (isAgentBundle) return null

    if (!isPermissionsLoading && !permissions?.granted) {
      return {
        tone: 'critical',
        icon: TrashIcon,
        disabled: true,
        label: t('action.delete.label'),
        title: (
          <InsufficientPermissionsMessage context="delete-document" currentUser={currentUser} />
        ),
      }
    }

    const getTitle = () => {
      if (hasScheduledRelease) {
        return t('action.delete.disabled.scheduled-release')
      }
      if (deleteOp.disabled) {
        return t(DISABLED_REASON_TITLE_KEY[deleteOp.disabled])
      }
      // Every disabled state says why, including while the perspective's target document (a
      // release copy or a variant) is still resolving, so Delete is never greyed out silently.
      if (!isTargetReady || isPermissionsLoading) {
        return t(DISABLED_REASON_TITLE_KEY.NOT_READY)
      }
      return ''
    }

    return {
      tone: 'critical',
      icon: TrashIcon,
      disabled:
        isDeleting ||
        hasScheduledRelease ||
        Boolean(deleteOp.disabled) ||
        isPermissionsLoading ||
        !isTargetReady,
      title: getTitle(),
      label: isDeleting ? t('action.delete.running.label') : t('action.delete.label'),
      shortcut: 'Ctrl+Alt+D',
      onHandle: handle,
      dialog: isConfirmDialogOpen && {
        type: 'custom',
        component: (
          <ConfirmDeleteDialog
            action="delete"
            id={draft?._id || id}
            type={type}
            onCancel={handleCancel}
            onConfirm={handleConfirm}
          />
        ),
      },
    }
  }, [
    currentUser,
    deleteOp.disabled,
    draft?._id,
    handle,
    handleCancel,
    handleConfirm,
    hasScheduledRelease,
    isAgentBundle,
    isTargetReady,
    id,
    isConfirmDialogOpen,
    isDeleting,
    isPermissionsLoading,
    permissions?.granted,
    t,
    type,
  ])
}

useDeleteAction.action = 'delete'
useDeleteAction.displayName = 'DeleteAction'
