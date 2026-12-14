import {useEffect, useState} from 'react'
import {Dialog as UIDialog, type DialogProps} from '@sanity/ui'

/**
 * `Dialog` of `@sanity/ui` 5 that is safe to mount already open. Its effect closes the native
 * dialog in its cleanup, and a development double-invoke of effects (`StrictMode`) queues a
 * `close` event for that first cleanup, which reaches `onClose` after the dialog opened again and
 * makes the owner unmount it at once. Opening it a frame after mount avoids the double-invoke.
 */
function DialogRoot({open = true, ...props}: DialogProps) {
  const [mounted, setMounted] = useState(false)
  useEffect(() => {
    const frame = requestAnimationFrame(() => setMounted(true))
    return () => cancelAnimationFrame(frame)
  }, [])
  return <UIDialog {...props} open={open && mounted} />
}

export const Dialog = Object.assign(DialogRoot, {
  Content: UIDialog.Content,
  Footer: UIDialog.Footer,
})
