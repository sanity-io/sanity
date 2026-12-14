import {clsx} from 'clsx'
import {
  type ComponentProps,
  type PointerEvent,
  type ReactEventHandler,
  type ReactNode,
  type RefAttributes,
  useEffect,
  useMemo,
  useRef,
} from 'react'
import {createPortal} from 'react-dom'
import {useTranslation} from 'react-i18next'
import {Box, type BoxProps, Dialog as UIDialog, Flex, Text} from 'ui5'

import {Button} from '../button/Button'
import {composeRefs} from '../hooks/composeRefs'
import {focusFirstDescendant} from '../hooks/focus'
import {LayerProvider} from '../layer/LayerProvider'
import {usePortal} from '../portal/usePortal'
import {type ContainerWidth, toDialogSize} from './containerWidth'
import {dialog, dialogContent, dialogFooter, hideCloseButton} from './Dialog.css'

type FooterButtonProps = Omit<
  Extract<ComponentProps<typeof Button>, {text: string}>,
  'size' | 'text'
> & {
  text?: string
}

/** @internal */
export interface DialogProps {
  /** Focus the first control in the body when the dialog opens. Defaults to `true`. */
  __unstable_autoFocus?: boolean
  /** Hides the close button in the header. */
  __unstable_hideCloseButton?: boolean
  /** Ref of the element that holds the body. */
  contentRef?: RefAttributes<HTMLDivElement>['ref']
  /**
   * The title. A string is the dialog's heading and names it for assistive technology. Other
   * content is drawn in a row of its own below the close button.
   */
  header?: ReactNode
  id?: string
  /**
   * Called when the user clicks the backdrop. The dialog stays open unless the handler closes it.
   * Without a handler a click on the backdrop does nothing.
   */
  onClickOutside?: () => void
  /** Called when the dialog should close: Escape, or the close button. */
  onClose?: () => void
  /**
   * The width of the dialog, as a container size: 0 is 320px, 1 is 640px (the default), 2 is
   * 960px, up to 5. `'auto'` is the widest size. An array gives a width per breakpoint.
   */
  width?: ContainerWidth
  /**
   * Dialog body height.
   * Set this to '100%' if you want overflow body content to be contained
   * and not trigger dynamic border visibility.
   */
  bodyHeight?: BoxProps['height']
  children?: ReactNode
  /**
   * Content for the footer row, in place of the confirm and cancel buttons. Use it for a footer
   * that user code supplies, such as a custom document action's.
   */
  footerContent?: ReactNode
  footer?: {
    cancelButton?: FooterButtonProps
    confirmButton?: FooterButtonProps
    /**
     * Description to be displayed side by side with the buttons.
     */
    description?: string
  }
  /**
   * If enabled, removes all default padding from dialog content.
   */
  padding?: boolean
  /** No effect. The dialog always renders in the browser's top layer. */
  animate?: boolean
  /** No effect. The dialog always renders in the browser's top layer. */
  portal?: boolean | string
  /** No effect. The dialog always renders in the browser's top layer. */
  position?: 'fixed' | 'absolute'
  /** No effect. */
  onActivate?: () => void
  /** No effect. */
  scheme?: string
  /** No effect. The top layer stacks dialogs by the time they opened. */
  zOffset?: number
}

function isOutsideDialog(event: PointerEvent<HTMLDialogElement>): boolean {
  if (event.target !== event.currentTarget) return false
  const rect = event.currentTarget.getBoundingClientRect()
  return (
    event.clientX < rect.left ||
    event.clientX > rect.right ||
    event.clientY < rect.top ||
    event.clientY > rect.bottom
  )
}

/**
 * Customized Sanity UI <Dialog> that enforces an opinionated footer layout with a max of two buttons (confirm and cancel).
 *
 * It is modal while it is mounted: render it only while it should be open.
 *
 * @internal
 */
export function Dialog({
  __unstable_autoFocus: autoFocus = true,
  __unstable_hideCloseButton: hideClose,
  bodyHeight,
  children,
  contentRef,
  footer,
  footerContent,
  header,
  id,
  onClickOutside,
  onClose,
  padding = true,
  width = 1,
  ref,
  className,
  onDragEnter,
  onDrop,
  // Props with no effect on the native dialog, kept so existing call sites still type-check
  animate: _animate,
  onActivate: _onActivate,
  portal: _portal,
  position: _position,
  scheme: _scheme,
  zOffset,
  ...rest
}: DialogProps &
  Pick<ComponentProps<'dialog'>, 'className' | 'onDragEnter' | 'onDrop'> &
  RefAttributes<HTMLDialogElement>) {
  const {t} = useTranslation()
  const {element: portalElement} = usePortal()
  const dialogRef = useRef<HTMLDialogElement | null>(null)
  const bodyRef = useRef<HTMLDivElement | null>(null)
  const mounted = useRef(true)
  const pressedBackdrop = useRef(false)
  const stringHeader = typeof header === 'string' ? header : undefined
  const bodyHeaderNode = header && typeof header !== 'string' ? header : null

  useEffect(() => {
    mounted.current = true
    return () => {
      mounted.current = false
    }
  }, [])

  // After `@sanity/ui`'s own effect has opened the dialog. The first control it would focus is the
  // close button, which is not where a task starts.
  useEffect(() => {
    if (autoFocus && bodyRef.current && focusFirstDescendant(bodyRef.current)) return
    dialogRef.current?.focus()
  }, [autoFocus])

  // A browser fires `close` in a task after `close()`. React's strict mode closes and reopens the
  // dialog on mount, so by then the dialog is open again and the event is not a request to close.
  const handleClose: ReactEventHandler<HTMLDialogElement> = (event) => {
    if (mounted.current && !event.currentTarget.open) onClose?.()
  }

  const handleCancel: ReactEventHandler<HTMLDialogElement> = (event) => {
    if (pressedBackdrop.current) {
      pressedBackdrop.current = false
      event.preventDefault()
      onClickOutside?.()
      return
    }
    // A dialog that cannot report that it closed must not close
    if (!onClose) event.preventDefault()
  }

  const handlePointerDown = (event: PointerEvent<HTMLDialogElement>) => {
    pressedBackdrop.current = isOutsideDialog(event)
  }

  const bodyRefs = useMemo(() => composeRefs<HTMLDivElement>(bodyRef, contentRef), [contentRef])

  const dialogRefs = useMemo(() => composeRefs<HTMLDialogElement>(dialogRef, ref), [ref])

  if (!portalElement) return null

  return createPortal(
    <LayerProvider zOffset={zOffset}>
      <UIDialog
        {...rest}
        className={clsx(dialog, hideClose && hideCloseButton, className)}
        header={stringHeader}
        id={id}
        onCancel={handleCancel}
        onClose={handleClose}
        onDragEnter={onDragEnter}
        onDrop={onDrop}
        onPointerDown={handlePointerDown}
        open
        ref={dialogRefs}
        size={toDialogSize(width) as ComponentProps<typeof UIDialog>['size']}
        tabIndex={-1}
      >
        <UIDialog.Content className={dialogContent} ref={bodyRefs}>
          {bodyHeaderNode && (
            <Box paddingX={4} paddingBottom={2}>
              {bodyHeaderNode}
            </Box>
          )}
          <Box
            height={bodyHeight}
            //  oxlint-disable-next-line @sanity/i18n/no-attribute-string-literals
            minHeight={bodyHeight === undefined ? 'min-content' : undefined}
            padding={padding ? 4 : 0}
          >
            {children}
          </Box>
        </UIDialog.Content>
        {footerContent && (
          <UIDialog.Footer className={dialogFooter}>{footerContent}</UIDialog.Footer>
        )}
        {!footerContent && (footer?.confirmButton || footer?.cancelButton) && (
          <UIDialog.Footer className={dialogFooter}>
            <Flex gap={3} justifyContent="flex-end" padding={3} alignItems="center">
              {footer?.description && (
                <Box flexBasis="0%" flexGrow={1} paddingLeft={1}>
                  <Text size={1} muted as="div" trim={true}>
                    {footer.description}
                  </Text>
                </Box>
              )}
              {onClose && (
                <Button
                  mode="bleed"
                  tone="default"
                  onClick={onClose}
                  data-testid="cancel-button"
                  {...footer.cancelButton}
                  text={footer.cancelButton?.text ?? t('common.dialog.cancel-button.text')}
                />
              )}
              {footer.confirmButton && (
                <Button
                  mode="default"
                  tone="critical"
                  data-testid="confirm-button"
                  {...footer.confirmButton}
                  text={footer.confirmButton.text ?? t('common.dialog.confirm-button.text')}
                />
              )}
            </Flex>
          </UIDialog.Footer>
        )}
      </UIDialog>
    </LayerProvider>,
    portalElement,
  )
}
