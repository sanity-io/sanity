import {type ComponentProps, type ReactNode, useEffect, useMemo, useRef, useState} from 'react'
import {PortalContext} from 'sanity/_singletons'
import {Dialog as UIDialog} from '@sanity/ui'

type DialogSize = 0 | 1 | 2 | 3 | 4 | 5

export interface DialogProps extends Omit<
  ComponentProps<'dialog'>,
  'children' | 'onClose' | 'open' | 'ref'
> {
  /** The heading, which also names the dialog */
  header?: string
  /** Called when the dialog should close: Escape, its close button or a press on the backdrop */
  onClose: () => void
  /** The width as a container size: 0 is 320px, 1 is 640px (the default), up to 5 is 1920px */
  width?: DialogSize
  /** A row under the content */
  footer?: ReactNode
  children?: ReactNode
}

/**
 * A modal dialog on `@sanity/ui` 5. Render it only while it should be open; it closes by being
 * unmounted. Studio overlays inside it (popovers, menus, pickers) render into the dialog, because
 * everything outside a modal dialog is inert.
 */
export function Dialog(props: DialogProps) {
  const {children, footer, header, onClose, width = 1, ...rest} = props
  const mounted = useRef(false)
  const [portalElement, setPortalElement] = useState<HTMLDivElement | null>(null)
  const portal = useMemo(() => ({element: portalElement}), [portalElement])

  useEffect(() => {
    mounted.current = true
    return () => {
      mounted.current = false
    }
  }, [])

  return (
    <UIDialog
      {...rest}
      header={header}
      // The native dialog closing is not always a request to close it: React's strict mode closes
      // and reopens it on mount, and the browser fires `close` in a task after `close()`
      onClose={(event) => {
        if (mounted.current && !event.currentTarget.open) onClose()
      }}
      // Escape is for an open popover, menu or picker inside the dialog first: the studio's own
      // popovers are `manual`, so the browser would otherwise close the dialog under them
      onCancel={(event) => {
        rest.onCancel?.(event)
        if (event.currentTarget.querySelector(':popover-open')) event.preventDefault()
      }}
      open
      size={width}
    >
      <PortalContext.Provider value={portal}>
        <UIDialog.Content>{children}</UIDialog.Content>
        {footer && <UIDialog.Footer>{footer}</UIDialog.Footer>}
      </PortalContext.Provider>
      <div ref={setPortalElement} />
    </UIDialog>
  )
}
