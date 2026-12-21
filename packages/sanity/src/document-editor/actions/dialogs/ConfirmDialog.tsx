import {type DocumentActionConfirmDialogProps} from 'sanity'
import {useTranslation} from 'sanity/i18n'

import {documentEditorLocaleNamespace} from '../../../core/i18n/localeNamespaces'
import {ConfirmPopover} from '../../../ui-components/confirmPopover/ConfirmPopover'
import {POPOVER_FALLBACK_PLACEMENTS} from './constants'

export function ConfirmDialog(props: {
  dialog: DocumentActionConfirmDialogProps
  referenceElement: HTMLElement | null
}) {
  const {dialog, referenceElement} = props
  const {t} = useTranslation(documentEditorLocaleNamespace)

  const {
    cancelButtonIcon,
    cancelButtonText,
    confirmButtonIcon,
    confirmButtonText,
    message,
    onCancel,
    onConfirm,
    tone,
  } = dialog

  return (
    <ConfirmPopover
      cancelButtonIcon={cancelButtonIcon}
      cancelButtonText={cancelButtonText || t('confirm-dialog.cancel-button.fallback-text')}
      confirmButtonIcon={confirmButtonIcon}
      confirmButtonText={confirmButtonText || t('confirm-dialog.confirm-button.fallback-text')}
      message={message}
      onCancel={onCancel}
      onConfirm={onConfirm}
      open
      referenceElement={referenceElement}
      tone={tone}
      placement="top"
      fallbackPlacements={POPOVER_FALLBACK_PLACEMENTS}
    />
  )
}
