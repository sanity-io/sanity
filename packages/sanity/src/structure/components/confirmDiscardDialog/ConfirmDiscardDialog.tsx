import {Text} from '@astryxdesign/core/Text'
import {useId} from 'react'
import {useTranslation} from 'sanity/i18n'

import {Dialog} from '../../../ui-components/dialog/Dialog'
import {structureLocaleNamespace} from '../../i18n'

interface ConfirmDiscardDialogProps {
  onCancel: () => void
  onConfirm: () => void
  publishedExists: boolean
}

/**
 * A confirmation dialog used to confirm discarding changes.
 * @internal
 */
export function ConfirmDiscardDialog({
  publishedExists,
  onCancel,
  onConfirm,
}: ConfirmDiscardDialogProps) {
  const {t} = useTranslation(structureLocaleNamespace)
  const dialogId = `deletion-confirmation-${useId()}`

  return (
    <Dialog
      width={1}
      id={dialogId}
      header={t('action.discard-changes.confirm-dialog.header.text')}
      footer={{
        confirmButton: {
          text: t('action.discard-changes.label'),
          onClick: onConfirm,
        },
      }}
      onClose={onCancel}
      onClickOutside={onCancel}
    >
      <Text as="div" hasCapsize type="supporting">
        {publishedExists
          ? t('action.discard-changes.confirm-dialog.confirm-discard-changes')
          : t('action.discard-changes.confirm-dialog.confirm-discard-changes-draft')}
      </Text>
    </Dialog>
  )
}
