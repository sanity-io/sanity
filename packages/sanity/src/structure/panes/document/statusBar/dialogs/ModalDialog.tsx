import {Dialog, DialogHeader} from '@astryxdesign/core/Dialog'
import {Layout, LayoutContent, LayoutFooter} from '@astryxdesign/core/Layout'
import {VStack} from '@astryxdesign/core/VStack'
import {useEffect, useState} from 'react'
import {type DocumentActionModalDialogProps} from 'sanity'

import {LegacyLayerProvider} from '../../../../../core/components/transitional/LegacyLayerProvider'
import {DEFAULT_DIALOG_WIDTH, DIALOG_WIDTH_TO_UI_WIDTH} from './constants'

/**
 * Dialog rendered by custom document actions of dialog type `dialog`.
 * As these are user configurable with public facing APIs, internal studio ui-components are not used.
 */
export function ModalDialog(props: {dialog: DocumentActionModalDialogProps}) {
  const {dialog} = props

  // A native modal dialog opens on top of the ones shown before it, and a child's effects run before
  // its parent's. Content that is a dialog itself (a confirm dialog) would open under this one, so
  // it mounts after this dialog is shown.
  const [isShown, setIsShown] = useState(false)
  useEffect(() => {
    const frame = requestAnimationFrame(() => setIsShown(true))
    return () => cancelAnimationFrame(frame)
  }, [])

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
          content={<LayoutContent padding={5}>{isShown ? dialog.content : null}</LayoutContent>}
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
