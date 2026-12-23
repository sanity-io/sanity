import {PortalProvider} from '@sanity/ui'
import {
  type ComponentProps,
  type KeyboardEvent,
  type MouseEvent,
  type ReactNode,
  useCallback,
  useLayoutEffect,
  useRef,
  useState,
} from 'react'
import {Dialog} from 'ui5'

import {cx} from '../util/cx'
import * as themeStyles from './themeTokens.module.css'

export type VisionDialogProps = Omit<
  ComponentProps<typeof Dialog>,
  'children' | 'header' | 'onClose' | 'open' | 'ref' | 'size'
> & {
  header: string
  children: ReactNode
  /** Under the content, which scrolls above it */
  footer?: ReactNode
  width?: ComponentProps<typeof Dialog>['size']
  onClose: () => void
}

/** Whether a click on the dialog element itself landed on its backdrop */
function isBackdropClick(event: MouseEvent<HTMLDialogElement>) {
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
 * A modal Sanity UI 5 dialog, in the top layer above everything in the tool. It closes on Escape,
 * the close button and a click on the backdrop, each of which calls `onClose`.
 *
 * Escape goes no further than the dialog, so a drawer or tool shortcut that holds it does not act
 * on it too, and a popover or menu in the dialog closes before the dialog does.
 *
 * The browser gives focus back to what had it when the dialog opened, but only when the dialog
 * closes itself. One that unmounts while open, as a dialog does when its action closes it, leaves
 * focus on `<body>`, so it is returned here too.
 */
export function VisionDialog(props: VisionDialogProps) {
  const {
    children,
    className,
    footer,
    onClick,
    onClose,
    onKeyDown,
    onMouseDown,
    width = 1,
    ...rest
  } = props
  // Read once, while the dialog renders and focus is still on what opened it. Effects would
  // see it moved into the dialog, or a second time after `<Activity>` shows the tree again.
  const [opener] = useState(() => document.activeElement)
  const root = useRef<HTMLDialogElement | null>(null)
  // A drag that starts in the content and ends on the backdrop clicks the dialog element too
  const pressedBackdrop = useRef(false)
  const [element, setElement] = useState<HTMLDialogElement | null>(null)
  const attach = useCallback((node: HTMLDialogElement | null) => {
    if (node) root.current = node
    setElement(node)
  }, [])

  useLayoutEffect(
    () => () => {
      // The cleanup also runs when a hidden `<Activity>` pauses the tree, with the dialog still open.
      // Once the commit is done, only an unmounted dialog has left the document.
      queueMicrotask(() => {
        if (!root.current || root.current.isConnected) return
        const active = document.activeElement
        const focusIsLost = active === null || active === document.body
        if (
          focusIsLost &&
          opener instanceof HTMLElement &&
          opener !== document.body &&
          opener.isConnected
        ) {
          opener.focus({preventScroll: true})
        }
      })
    },
    [opener],
  )

  return (
    <Dialog
      {...rest}
      className={cx(themeStyles.themeTokens, className)}
      // `closedby="any"` closes it on a backdrop click where the browser supports it. Closing it
      // here as well covers the others, and the second `close()` does nothing.
      onClick={(event) => {
        onClick?.(event)
        const pressed = pressedBackdrop.current
        pressedBackdrop.current = false
        if (pressed && isBackdropClick(event)) event.currentTarget.close()
      }}
      onMouseDown={(event) => {
        onMouseDown?.(event)
        pressedBackdrop.current = isBackdropClick(event)
      }}
      // React passes a `close` event on to the handlers of the elements around the one it fired
      // on, so a dialog nested in this one would close this one too. The event arrives in a later
      // task, so a dialog that closed and opened again since, as it does when StrictMode or a
      // hidden `<Activity>` re-runs its effects, is still open and stays so.
      onClose={(event) => {
        if (event.target === event.currentTarget && !event.currentTarget.open) onClose()
      }}
      onKeyDown={(event: KeyboardEvent<HTMLDialogElement>) => {
        onKeyDown?.(event)
        if (event.key !== 'Escape') return
        // Not cancelled, which would keep the browser from closing the dialog or a popover in it
        event.stopPropagation()
      }}
      open
      ref={attach}
      size={width}
    >
      {/* Temporary, until the Calendar of `sanity` moves its tooltips to Sanity UI 5. Everything
          outside a modal dialog is inert, so the tooltips of the Sanity UI 4 calendar in a dialog
          open in the dialog rather than in the studio's portal. */}
      <PortalProvider element={element}>
        <Dialog.Content>{children}</Dialog.Content>
        {footer && <Dialog.Footer>{footer}</Dialog.Footer>}
      </PortalProvider>
    </Dialog>
  )
}
