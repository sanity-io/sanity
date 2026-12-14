import {createContext} from 'react'

/** @internal */
export interface BoundaryElementContextValue {
  element: HTMLElement | null
}

/** @internal */
export const BoundaryElementContext = createContext<BoundaryElementContextValue | null>(null)
