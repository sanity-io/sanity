import {ThemeColorProvider} from '@sanity/ui'
import {type MouseEvent, useCallback} from 'react'
import {Text} from 'ui5'

import {Dialog} from '../../../../../ui-components/dialog/Dialog'
import {useTranslation} from '../../../../i18n/hooks/useTranslation'
import {commentsLocaleNamespace} from '../../../i18n'

/**
 * @beta
 * @hidden
 */
export interface CommentInputDiscardDialogProps {
  onClose: () => void
  onConfirm: () => void
}

/**
 * @beta
 * @hidden
 */
export function CommentInputDiscardDialog(props: CommentInputDiscardDialogProps) {
  const {t} = useTranslation(commentsLocaleNamespace)
  const {onClose, onConfirm} = props

  const handleCancelClick = useCallback(
    (e: MouseEvent<HTMLButtonElement>) => {
      e.stopPropagation()
      onClose()
    },
    [onClose],
  )

  const handleConfirmClick = useCallback(
    (e: MouseEvent<HTMLButtonElement>) => {
      e.stopPropagation()
      onConfirm()
    },
    [onConfirm],
  )

  // The ThemeColorProvider is needed to make sure that the backdrop of the dialog not
  // inherits the tone of parent color providers.
  return (
    <ThemeColorProvider tone="default">
      <Dialog
        header={t('discard.header')}
        id="discard-comment-dialog"
        onClose={onClose}
        width={0}
        onClickOutside={onClose}
        footer={{
          cancelButton: {
            onClick: handleCancelClick,
          },
          confirmButton: {
            onClick: handleConfirmClick,
            text: t('discard.button-confirm'),
            tone: 'critical',
          },
        }}
      >
        <Text size={1} as="div" trim={true}>
          {t('discard.text')}
        </Text>
      </Dialog>
    </ThemeColorProvider>
  )
}
