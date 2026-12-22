import {ResetIcon} from '@sanity/icons/Reset'
import {useCallback, useMemo, useState} from 'react'
import {type DocumentActionComponent, useCurrentUser} from 'sanity'
import {useTranslation} from 'sanity/i18n'

import {InsufficientPermissionsMessage} from '../../../core/components/InsufficientPermissionsMessage'
import {useDocumentOperation} from '../../../core/hooks/useDocumentOperation'
import {
  getPairTarget,
  getTargetScopeId,
  getTargetSiblings,
} from '../../../core/hooks/useTargetDocumentState'
import {documentEditorLocaleNamespace} from '../../../core/i18n/localeNamespaces'
import {useDocumentPairPermissions} from '../../../core/store/grants/documentPairPermissions'
import {isPublishedId} from '../../../core/util/draftUtils'
import {useDocumentEditor} from '../../hooks/useDocumentEditor'
import {ConfirmDiscardDialog} from '../confirmDiscardDialog/ConfirmDiscardDialog'
import {DISCARD_CHANGES_DISABLED_REASON} from './operationDisabledReasons'

// React Compiler needs functions that are hooks to have the `use` prefix, pascal case are treated as a component, these are hooks even though they're confusingly named `DocumentActionComponent`
/** @internal */
export const useDiscardChangesAction: DocumentActionComponent = ({id, type, version, draft}) => {
  const {displayed, targetDocumentState} = useDocumentEditor()
  // The scope of the document targeted by the selected perspective (undefined when the target is
  // still resolving or the draft/published pair applies). While resolving, the action is disabled
  // below instead of silently operating on the base pair.
  const isTargetReady = targetDocumentState.status === 'ready'
  const scopeId = getTargetScopeId(targetDocumentState)
  // Confirmation copy depends on whether a published counterpart exists in the current lane
  // ("revert to published" vs "delete document").
  const siblings = getTargetSiblings(targetDocumentState)
  const publishedCounterpartExists = Boolean(siblings?.published)

  const {discardChanges} = useDocumentOperation(id, type, getPairTarget(targetDocumentState))
  const [isConfirmDialogOpen, setConfirmDialogOpen] = useState(false)
  const [permissions, isPermissionsLoading] = useDocumentPairPermissions({
    id,
    type,
    version: scopeId,
    permission: 'discardDraft',
    listener: 'document',
  })
  const currentUser = useCurrentUser()

  const {t} = useTranslation(documentEditorLocaleNamespace)
  const isPublished = displayed?._id && isPublishedId(displayed?._id)

  const handleConfirm = useCallback(() => {
    discardChanges.execute()
    setConfirmDialogOpen(false)
  }, [discardChanges])

  const handleCancel = useCallback(() => {
    setConfirmDialogOpen(false)
  }, [])

  const handle = useCallback(() => {
    setConfirmDialogOpen(true)
  }, [])

  return useMemo(() => {
    // This document has neither a draft nor a version so there isn't anything to discard
    if (!version && !draft) {
      return null
    }
    // isPublished = we are currently editing the published version and never want to show "Discard drafts" in this case
    if (isPublished) {
      return null
    }

    if (!isPermissionsLoading && !permissions?.granted) {
      return {
        tone: 'critical',
        icon: ResetIcon,
        disabled: true,
        label: t('action.discard-changes.label'),
        title: (
          <InsufficientPermissionsMessage context="discard-changes" currentUser={currentUser} />
        ),
      }
    }

    return {
      tone: 'critical',
      icon: ResetIcon,
      disabled: Boolean(discardChanges.disabled) || isPermissionsLoading || !isTargetReady,
      title: t(
        (discardChanges.disabled && DISCARD_CHANGES_DISABLED_REASON[discardChanges.disabled]) || '',
      ),
      label: t('action.discard-changes.label'),
      onHandle: handle,
      dialog: isConfirmDialogOpen && {
        type: 'custom',
        component: (
          <ConfirmDiscardDialog
            onCancel={handleCancel}
            onConfirm={handleConfirm}
            publishedExists={publishedCounterpartExists}
          />
        ),
      },
    }
  }, [
    currentUser,
    handleConfirm,
    handleCancel,
    isConfirmDialogOpen,
    discardChanges.disabled,
    publishedCounterpartExists,
    version,
    draft,
    handle,
    isPermissionsLoading,
    isPublished,
    isTargetReady,
    permissions?.granted,
    t,
  ])
}

useDiscardChangesAction.action = 'discardChanges'
useDiscardChangesAction.displayName = 'DiscardChangesAction'
