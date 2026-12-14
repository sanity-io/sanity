import {type ReactNode} from 'react'
import {createPortal} from 'react-dom'

import {usePortal} from './usePortal'

/** @internal */
export interface PortalProps {
  children?: ReactNode
  /** Renders into the named element from `PortalProvider`'s `__unstable_elements` when it exists. */
  __unstable_name?: string
}

/**
 * Renders its children into the nearest `PortalProvider` element, or `document.body`.
 *
 * @internal
 */
export function Portal({children, __unstable_name}: PortalProps) {
  const {element, elements} = usePortal()
  const target = (__unstable_name && elements?.[__unstable_name]) || element
  if (!target) return null
  return createPortal(children, target)
}
