import {Dialog, type DialogProps} from '@sanity/ui'
import {type ComponentProps, useLayoutEffect, useRef, useState} from 'react'

/**
 * A `@sanity/ui` dialog that hands focus back to what had it when the dialog opened, as the
 * native `<dialog>` does: the button or menu that opened it, or the editor a shortcut was
 * pressed in. `Dialog` moves focus in but leaves it on `<body>` once it unmounts.
 *
 * Focus only returns when it is on `<body>` after the dialog is gone: a click outside on
 * another control has moved it there already, and it stays.
 */
export function VisionDialog(props: Omit<ComponentProps<typeof Dialog>, 'ref'> & DialogProps) {
  // Read once, while the dialog renders and focus is still on what opened it. Effects would
  // see it moved into the dialog, or a second time after `<Activity>` shows the tree again.
  const [opener] = useState(() => document.activeElement)
  const root = useRef<HTMLDivElement | null>(null)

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
      {...props}
      ref={(element) => {
        if (element) root.current = element
      }}
    />
  )
}
