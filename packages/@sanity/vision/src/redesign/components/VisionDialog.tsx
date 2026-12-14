import {
  type ComponentProps,
  type ReactNode,
  type Ref,
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from 'react'
import {Dialog} from '@sanity/ui'

import {cx} from '../util/cx'
import * as themeStyles from './themeTokens.module.css'
import * as styles from './VisionDialog.module.css'

type DialogSize = 0 | 1 | 2 | 3 | 4 | 5

export interface VisionDialogProps extends Omit<
  ComponentProps<'dialog'>,
  'children' | 'onClose' | 'open' | 'ref'
> {
  /**
   * The title. A string is the dialog's heading and names it for assistive technology; other
   * content is drawn in a row of its own at the top, and names the dialog the same way.
   */
  header?: ReactNode
  /** Called when the dialog should close: Escape, its close button or a press on the backdrop */
  onClose: () => void
  /** The width as a container size: 0 is 320px, 1 is 640px (the default), 2 is 960px, up to 5 */
  width?: DialogSize
  /** A row under the content, set apart by a border */
  footer?: ReactNode
  /** No effect: the dialog fades and scales in on its own */
  animate?: boolean
  /** No effect: a press on the backdrop closes the dialog through `onClose` */
  onClickOutside?: () => void
  ref?: Ref<HTMLDialogElement>
  children?: ReactNode
}

/**
 * A modal `@sanity/ui` dialog that hands focus back to what had it when the dialog opened, as the
 * native `<dialog>` does: the button or menu that opened it, or the editor a shortcut was
 * pressed in. Render it only while it should be open; it closes by being unmounted.
 *
 * Focus only returns when it is on `<body>` after the dialog is gone: a click outside on
 * another control has moved it there already, and it stays.
 */
export function VisionDialog(props: VisionDialogProps) {
  const {
    animate: _animate,
    children,
    className,
    footer,
    header,
    onClickOutside: _onClickOutside,
    onClose,
    ref,
    width = 1,
    ...rest
  } = props
  // Read once, while the dialog renders and focus is still on what opened it. Effects would
  // see it moved into the dialog, or a second time after `<Activity>` shows the tree again.
  const [opener] = useState(() => document.activeElement)
  const root = useRef<HTMLDialogElement | null>(null)
  const mounted = useRef(false)
  const headerId = useId()
  const stringHeader = typeof header === 'string' ? header : undefined
  const nodeHeader = header && typeof header !== 'string' ? header : null

  const setRoot = useCallback(
    (element: HTMLDialogElement | null) => {
      if (element) root.current = element
      if (typeof ref === 'function') ref(element)
      else if (ref) ref.current = element
    },
    [ref],
  )

  useEffect(() => {
    mounted.current = true
    return () => {
      mounted.current = false
    }
  }, [])

  // `Dialog` only labels itself with a string header
  useEffect(() => {
    const element = root.current
    if (!element || !nodeHeader) return undefined
    element.setAttribute('aria-labelledby', headerId)
    return () => element.removeAttribute('aria-labelledby')
  }, [headerId, nodeHeader])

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
      className={cx(styles.dialog, themeStyles.themeTokens, className)}
      header={stringHeader}
      // The native dialog closing is not always a request to close it. A hidden `<Activity>`
      // closes it with the tree's effects, and React's strict mode closes and reopens it on mount;
      // the browser fires `close` in a task after `close()`, by when it is open again.
      onClose={(event) => {
        if (mounted.current && !event.currentTarget.open) onClose()
      }}
      open
      ref={setRoot}
      size={width}
    >
      {nodeHeader && (
        <div className={styles.nodeHeader} id={headerId}>
          {nodeHeader}
        </div>
      )}
      <Dialog.Content className={styles.content}>{children}</Dialog.Content>
      {footer && <Dialog.Footer className={styles.footer}>{footer}</Dialog.Footer>}
    </Dialog>
  )
}
