import {Dialog, DialogHeader} from '@astryxdesign/core/Dialog'
import {Layout, LayoutContent, LayoutFooter} from '@astryxdesign/core/Layout'
import {VStack} from '@astryxdesign/core/VStack'
import {type DocumentActionModalDialogProps} from 'sanity'

import {LegacyLayerProvider} from '../../../../../core/components/transitional/LegacyLayerProvider'
import {DEFAULT_DIALOG_WIDTH, DIALOG_WIDTH_TO_UI_WIDTH} from './constants'

/**
 * Dialog rendered by custom document actions of dialog type `dialog`.
 * As these are user configurable with public facing APIs, internal studio ui-components are not used.
 */
export function ModalDialog(props: {dialog: DocumentActionModalDialogProps}) {
  const {dialog} = props

  const showCloseButton = dialog.showCloseButton !== false
  const hasHeader = Boolean(dialog.header) || showCloseButton

  return (
    <LegacyLayerProvider zOffset="fullscreen">
      <Dialog
        isOpen
        onOpenChange={(isOpen) => {
          if (!isOpen) dialog.onClose()
        }}
        padding={0}
        width={
          dialog.width === undefined ? DEFAULT_DIALOG_WIDTH : DIALOG_WIDTH_TO_UI_WIDTH[dialog.width]
        }
      >
        <Layout
          header={
            hasHeader ? (
              <DialogHeader
                title={dialog.header}
                onOpenChange={showCloseButton ? () => dialog.onClose() : undefined}
              />
            ) : undefined
          }
          content={<LayoutContent padding={5}>{dialog.content}</LayoutContent>}
          footer={
            dialog.footer ? (
              <LayoutFooter hasDivider padding={0}>
                <VStack paddingInline={5} paddingBlock={3}>
                  {dialog.footer}
                </VStack>
              </LayoutFooter>
            ) : undefined
          }
        />
      </Dialog>
    </LegacyLayerProvider>
  )
}
