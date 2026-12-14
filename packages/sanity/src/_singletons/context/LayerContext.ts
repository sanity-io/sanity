import {createContext} from 'react'

/** @internal */
export interface LayerContextValue {
  isTopLayer: boolean
  level: number
  registerChild: (childLevel: number) => () => void
  size: number
  zIndex: number
}

/** @internal */
export const LayerContext = createContext<LayerContextValue | null>(null)
