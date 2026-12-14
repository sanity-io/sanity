import {CloseIcon} from '@sanity/icons/Close'
import {clsx} from 'clsx'
import {
  type ComponentProps,
  type KeyboardEvent,
  type MouseEvent,
  type PointerEvent,
  type ReactEventHandler,
  type ReactNode,
  type RefAttributes,
  useEffect,
  useEffectEvent,
  useId,
  useMemo,
  useRef,
  useState,
} from 'react'
import {createPortal} from 'react-dom'
import {useTranslation} from 'react-i18next'
import {Box, type BoxProps, Dialog as UIDialog, Flex, IconButton, Text} from 'ui5'

import {V4PortalBridge} from '../../core/studio/transitional/V4PortalBridge'
import {Button} from '../button/Button'
import {composeRefs} from '../hooks/composeRefs'
import {focusFirstDescendant} from '../hooks/focus'
import {LayerProvider} from '../layer/LayerProvider'
import {PortalProvider} from '../portal/PortalProvider'
import {usePortal} from '../portal/usePortal'
import {type ContainerWidth, toDialogSize} from './containerWidth'
import {
  closeButton,
  dialogCardMarker,
  dialog,
  dialogContent,
  dialogFooter,
  hideCloseButton,
  portalTarget,
} from './Dialog.css'

const TERTIARY = 'tertiary'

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
  /** Hides the close button in the header. The dialog has one only when it has an `onClose`. */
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
  /**
   * Called when the dialog should close: Escape, the close button, or anything that closed the
   * native dialog. The dialog never closes by itself: the owner unmounts it, and a dialog that is
   * still mounted stays open. Without it the dialog has no close button and Escape does nothing.
   */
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
  Omit<ComponentProps<'dialog'>, 'open' | 'onClose' | 'children' | 'ref' | keyof DialogProps> &
  RefAttributes<HTMLDialogElement>) {
  const {t} = useTranslation()
  const {element: portalElement, elements: portalElements} = usePortal()
  const headerId = useId()
  const dialogRef = useRef<HTMLDialogElement | null>(null)
  const bodyRef = useRef<HTMLDivElement | null>(null)
  const mounted = useRef(true)
  const pressedBackdrop = useRef(false)
  const handledEscape = useRef(false)
  /** The element the popovers, menus and pickers below the dialog render into. */
  const [dialogPortalElement, setDialogPortalElement] = useState<HTMLDivElement | null>(null)
  const stringHeader = typeof header === 'string' ? header : undefined
  const bodyHeaderNode = header && typeof header !== 'string' ? header : null

  useEffect(() => {
    mounted.current = true
    return () => {
      mounted.current = false
    }
  }, [])

  // `@sanity/ui` draws its own close button, which closes the native dialog before the owner has a
  // say. It is hidden for good: with CSS, and for assistive technology and tests that load none.
  useEffect(() => {
    const own = dialogRef.current?.querySelector(':scope > :first-child > button')
    own?.setAttribute('hidden', '')
    own?.setAttribute('tabindex', '-1')
    own?.removeAttribute('aria-label')
  }, [])

  // `@sanity/ui` only labels the dialog with a string header
  useEffect(() => {
    const element = dialogRef.current
    if (!element || !bodyHeaderNode) return undefined
    element.setAttribute('aria-labelledby', headerId)
    return () => element.removeAttribute('aria-labelledby')
  }, [bodyHeaderNode, headerId])

  // After `@sanity/ui`'s own effect has opened the dialog. The first control it would focus is the
  // close button, which is not where a task starts.
  // Only on open: a later change of `__unstable_autoFocus` (e.g. once content has loaded) must not
  // pull focus away from where the user is.
  const focusOnOpen = useEffectEvent(() => {
    if (autoFocus && bodyRef.current && focusFirstDescendant(bodyRef.current)) return
    dialogRef.current?.focus()
  })
  useEffect(() => {
    focusOnOpen()
  }, [])

  // The native dialog closed, which nothing here asks for. A browser fires `close` in a task after
  // `close()`, and React's strict mode closes and reopens the dialog on mount, so a dialog that is
  // open again by then wasn't asked to close. Otherwise the owner decides whether it goes: a
  // dialog that is still mounted a frame later is opened again.
  const handleClose: ReactEventHandler<HTMLDialogElement> = (event) => {
    const element = event.currentTarget
    if (!mounted.current || element.open) return
    onClose?.()
    requestAnimationFrame(() => {
      if (mounted.current && element.isConnected && !element.open) element.showModal()
    })
  }

  // The browser asks to close the dialog (Escape, a click on the backdrop). It never does that
  // before the owner has decided.
  const handleCancel: ReactEventHandler<HTMLDialogElement> = (event) => {
    event.preventDefault()
    if (pressedBackdrop.current) {
      pressedBackdrop.current = false
      onClickOutside?.()
      return
    }
    if (handledEscape.current) return
    onClose?.()
  }

  // Escape closes the topmost overlay only: an open menu or popover inside the dialog takes it
  // first, and so does a dialog nested in this one (it stops the event).
  const handleKeyDown = (event: KeyboardEvent<HTMLDialogElement>) => {
    rest.onKeyDown?.(event)
    if (event.key !== 'Escape' || event.defaultPrevented) return
    if (event.target instanceof Element) {
      const popover = event.target.closest('[popover]')
      if (popover?.matches(':popover-open')) return
    }
    event.preventDefault()
    event.stopPropagation()
    handledEscape.current = true
    requestAnimationFrame(() => {
      handledEscape.current = false
    })
    onClose?.()
  }

  const handlePointerDown = (event: PointerEvent<HTMLDialogElement>) => {
    pressedBackdrop.current = isOutsideDialog(event)
  }

  // A backdrop press that didn't end in a light-dismiss `cancel` must not turn the next Escape into
  // an outside click: the browser fires that `cancel` while it handles the click, so clear after it
  const handleClick = (event: MouseEvent<HTMLDialogElement>) => {
    rest.onClick?.(event)
    setTimeout(() => {
      pressedBackdrop.current = false
    }, 0)
  }

  const bodyRefs = useMemo(() => composeRefs<HTMLDivElement>(bodyRef, contentRef), [contentRef])

  const dialogRefs = useMemo(() => composeRefs<HTMLDialogElement>(dialogRef, ref), [ref])

  if (!portalElement) return null

  return createPortal(
    <LayerProvider zOffset={zOffset}>
      <UIDialog
        {...rest}
        className={clsx(dialog, hideCloseButton, className)}
        header={stringHeader}
        id={id}
        onCancel={handleCancel}
        onClose={handleClose}
        onDragEnter={onDragEnter}
        onDrop={onDrop}
        onKeyDown={handleKeyDown}
        onClick={handleClick}
        onPointerDown={handlePointerDown}
        open
        ref={dialogRefs}
        size={toDialogSize(width) as ComponentProps<typeof UIDialog>['size']}
        tabIndex={-1}
      >
        {onClose && !hideClose && (
          <IconButton
            aria-label={t('common.dialog.close-button.aria-label')}
            className={closeButton}
            icon={CloseIcon}
            level={TERTIARY}
            onClick={onClose}
          />
        )}
        {/* The dialog's own box, for selectors written against v4's `DialogCard` (the native
            dialog's `data-ui` is ui5's). Fills the dialog, invisible and click-through. */}
        <div aria-hidden="true" className={dialogCardMarker} data-ui="DialogCard" />
        <UIDialog.Content className={dialogContent} ref={bodyRefs}>
          {bodyHeaderNode && (
            <Box id={headerId} paddingX={4} paddingBottom={2}>
              {bodyHeaderNode}
            </Box>
          )}
          <Box
            height={bodyHeight}
            minHeight={bodyHeight === undefined ? 'min-content' : undefined}
            padding={padding ? 4 : 0}
          >
            <PortalProvider
              __unstable_elements={portalElements}
              element={dialogPortalElement ?? portalElement}
            >
              <V4PortalBridge element={dialogPortalElement}>{children}</V4PortalBridge>
            </PortalProvider>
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
        <div className={portalTarget} data-ui="DialogPortal" ref={setDialogPortalElement} />
      </UIDialog>
    </LayerProvider>,
    portalElement,
  )
}
