import {createContext} from 'react'

/** @internal */
export interface PortalContextValue {
  element: HTMLElement | null
  elements?: Record<string, HTMLElement | null | undefined>
}

/** @internal */
export const PortalContext = createContext<PortalContextValue | null>(null)
