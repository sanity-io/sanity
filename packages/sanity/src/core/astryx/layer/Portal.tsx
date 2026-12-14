import {type ReactNode} from 'react'
import {createPortal} from 'react-dom'

import {type PortalContextValue} from './portalContext'
import {usePortal} from './usePortal'

/** @internal */
export interface PortalProps {
  children?: ReactNode
  /** Renders into the named element of `PortalProvider`'s `__unstable_elements` instead. @beta */
  __unstable_name?: string
}

/**
 * The element a `Portal` renders into: the named element when `name` is given, otherwise the
 * context's element, falling back to the `default` named element in both cases.
 */
export function resolvePortalElement(
  portal: PortalContextValue,
  name?: string,
): HTMLElement | null {
  return (name ? portal.elements?.[name] : portal.element) || portal.elements?.default || null
}

/**
 * Renders its children into the element of the nearest `PortalProvider`, or `document.body`. It
 * renders nothing while there is no such element.
 *
 * Astryx popovers, dialogs and toasts already use the browser's top layer, so only reach for this
 * to put plain content somewhere else in the document.
 *
 * @internal
 */
export function Portal({children, __unstable_name: name}: PortalProps) {
  const portal = usePortal()
  const element = resolvePortalElement(portal, name)
  return element ? createPortal(children, element) : null
}
