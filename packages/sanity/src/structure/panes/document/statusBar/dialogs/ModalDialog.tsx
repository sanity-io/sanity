import {Dialog, DialogHeader} from '@astryxdesign/core/Dialog'
import {Layout, LayoutContent, LayoutFooter} from '@astryxdesign/core/Layout'
import {VStack} from '@astryxdesign/core/VStack'
import {useEffect, useRef, useState} from 'react'
import {createPortal} from 'react-dom'
import {type DocumentActionModalDialogProps} from 'sanity'

import {focusFirstDescendant, PortalProvider, usePortal} from '../../../../../core/astryx'
import {LegacyLayerProvider} from '../../../../../core/components/transitional/LegacyLayerProvider'
import {DEFAULT_DIALOG_WIDTH, DIALOG_WIDTH_TO_UI_WIDTH} from './constants'

/**
 * Dialog rendered by custom document actions of dialog type `dialog`.
 * As these are user configurable with public facing APIs, internal studio ui-components are not used.
 */
export function ModalDialog(props: {dialog: DocumentActionModalDialogProps}) {
  const {dialog} = props
  const {element: portalElement} = usePortal()

  // A native modal dialog opens on top of the ones shown before it, and a child's effects run before
  // its parent's. Content that is a dialog itself (a confirm dialog) would open under this one, so
  // it mounts after this dialog is shown.
  const [isShown, setIsShown] = useState(false)
  useEffect(() => {
    const frame = requestAnimationFrame(() => setIsShown(true))
    return () => cancelAnimationFrame(frame)
  }, [])

  // The dialog focused its header before the content mounted: hand the focus to the content's first
  // control, as the dialog would have done had the content been there
  const contentRef = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const content = contentRef.current
    if (isShown && content && !content.contains(document.activeElement)) {
      focusFirstDescendant(content)
    }
  }, [isShown])

  // The dialog is modal: everything outside it is inert, so what the extension's content or footer
  // portals (a select's or an autocomplete's list) has to open inside it
  const [dialogElement, setDialogElement] = useState<HTMLDialogElement | null>(null)

  const showCloseButton = dialog.showCloseButton !== false
  const hasHeader = Boolean(dialog.header) || showCloseButton

  const modal = (
    <LegacyLayerProvider zOffset="fullscreen">
      <Dialog
        isOpen
        onOpenChange={(isOpen) => {
          if (!isOpen) dialog.onClose()
        }}
        padding={0}
        ref={setDialogElement}
        width={
          dialog.width === undefined ? DEFAULT_DIALOG_WIDTH : DIALOG_WIDTH_TO_UI_WIDTH[dialog.width]
        }
      >
        <PortalProvider element={dialogElement}>
          <Layout
            header={
              hasHeader ? (
                <DialogHeader
                  title={dialog.header}
                  onOpenChange={
                    showCloseButton
                      ? (isOpen: boolean) => {
                          if (!isOpen) dialog.onClose()
                        }
                      : undefined
                  }
                />
              ) : undefined
            }
            content={
              <LayoutContent padding={5}>
                <div ref={contentRef}>{isShown ? dialog.content : null}</div>
              </LayoutContent>
            }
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
        </PortalProvider>
      </Dialog>
    </LegacyLayerProvider>
  )

  // The dialog sits in the top layer wherever it is in the document: it goes to the portal element
  // (the document panel's) as the `@sanity/ui` 4 dialog did, so the panel contains it
  return portalElement ? createPortal(modal, portalElement) : modal
}
