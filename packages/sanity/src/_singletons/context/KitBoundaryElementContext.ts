import {createContext} from 'react'

/**
 * The value `useBoundaryElement()` of the Studio UI kit returns.
 *
 * @internal
 */
export interface BoundaryElementContextValue {
  version: 0.0
  element: HTMLElement | null
}

/**
 * Context of the Studio UI kit's boundary element (`BoundaryElementProvider`).
 *
 * @internal
 */
export const KitBoundaryElementContext = createContext<BoundaryElementContextValue | null>(null)
