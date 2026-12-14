import {useId} from 'react'
import {type DocumentActionModalDialogProps} from 'sanity'
import {useTranslation} from 'sanity/i18n'

import {useZIndex} from '../../../../../core/components/zOffsets/useZIndex'
import {Box, Dialog} from '../../../../../kit'
import {structureLocaleNamespace} from '../../../../i18n'
import {DIALOG_WIDTH_TO_UI_WIDTH} from './constants'

/**
 * Dialog rendered by custom document actions of dialog type `dialog`.
 * As these are user configurable with public facing APIs, internal studio ui-components are not used.
 */
export function ModalDialog(props: {dialog: DocumentActionModalDialogProps}) {
  const {dialog} = props
  const dialogId = useId()
  const {t} = useTranslation(structureLocaleNamespace)
  const zOffsets = useZIndex()

  const footer = dialog.footer && (
    <Box paddingX={4} paddingY={3}>
      {dialog.footer}
    </Box>
  )

  return (
    <Dialog
      animate
      __unstable_hideCloseButton={dialog.showCloseButton === false}
      closeButtonLabel={t('document-action.dialog.close-button.aria-label')}
      footer={footer}
      header={dialog.header}
      id={dialogId}
      onClose={dialog.onClose}
      onClickOutside={dialog.onClose}
      width={dialog.width === undefined ? 1 : DIALOG_WIDTH_TO_UI_WIDTH[dialog.width]}
      zOffset={zOffsets.fullscreen}
    >
      <Box padding={4}>{dialog.content}</Box>
    </Dialog>
  )
}
