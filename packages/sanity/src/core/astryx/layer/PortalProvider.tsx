import {type ReactNode, useSyncExternalStore} from 'react'

import {PortalContext, type PortalContextValue} from './portalContext'

/** @internal */
export interface PortalProviderProps {
  children?: ReactNode
  /** The element portals render into. Defaults to `document.body`. */
  element?: HTMLElement | null
  /** Named portal elements, picked with `<Portal __unstable_name="…">`. @beta */
  __unstable_elements?: Record<string, HTMLElement | null | undefined>
}

const emptySubscribe = () => () => {}
const getDocumentBody = () => document.body
const getNoBody = () => null

/**
 * Sets where `Portal` renders its children, instead of `document.body`.
 *
 * @internal
 */
export function PortalProvider({
  children,
  element,
  __unstable_elements: elements,
}: PortalProviderProps) {
  const fallbackElement = useSyncExternalStore(emptySubscribe, getDocumentBody, getNoBody)

  const value: PortalContextValue = {
    version: 0,
    boundaryElement: null,
    element: element || fallbackElement,
    elements,
  }

  return <PortalContext value={value}>{children}</PortalContext>
}
