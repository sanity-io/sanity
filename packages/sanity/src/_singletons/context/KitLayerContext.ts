import {createContext} from 'react'

/**
 * The value `useLayer()` of the Studio UI kit returns.
 *
 * @internal
 */
export interface LayerContextValue {
  version: 0.0
  /** `true` while no layer is registered below this one: only the top layer handles Escape */
  isTopLayer: boolean
  level?: number
  /** Registers a nested layer with this one and every ancestor; returns the unregister function */
  registerChild: (childLevel?: number) => () => void
  /** The number of layers registered below this one */
  size: number
  zIndex: number
}

/**
 * Context of the Studio UI kit's layer stack (`LayerProvider`, `Layer`).
 *
 * @internal
 */
export const KitLayerContext = createContext<LayerContextValue | null>(null)
