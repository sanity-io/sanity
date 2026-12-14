// oxlint-disable-next-line no-restricted-imports -- the gap kit lives under core/astryx and cannot add to `_singletons`; the layer context is only read by the kit
import {createContext} from 'react'

/**
 * The value `useLayer` returns.
 *
 * @internal
 */
export interface LayerContextValue {
  version: 0
  /** `true` while no layer is open inside this one. */
  isTopLayer: boolean
  /** How many layers deep this one is. The outermost provider is level 1. */
  level: number
  /** Called by a nested provider to announce itself. Returns the function that withdraws it. */
  registerChild: (level?: number) => () => void
  /** How many layers are open inside this one. */
  size: number
  /**
   * The `z-index` of this layer: the sum of every `zOffset` from the root down. Astryx overlays
   * render in the top layer and need none, so it is only for plain elements that must stack above
   * a sibling.
   */
  zIndex: number
}

/** @internal */
export const LayerContext = createContext<LayerContextValue | null>(null)

/** @internal */
export interface LayerState {
  childLayers: Map<number, number>
  childrenWithoutLevel: number
}

/** @internal */
export type LayerAction = {type: 'child/register' | 'child/unregister'; level: number | undefined}

/** @internal */
export const INITIAL_LAYER_STATE: LayerState = {
  childLayers: new Map(),
  childrenWithoutLevel: 0,
}

/** @internal */
export function layerReducer(state: LayerState, action: LayerAction): LayerState {
  const {level} = action
  if (action.type === 'child/register') {
    if (level === undefined) {
      return {...state, childrenWithoutLevel: state.childrenWithoutLevel + 1}
    }
    const childLayers = new Map(state.childLayers)
    childLayers.set(level, (childLayers.get(level) ?? 0) + 1)
    return {...state, childLayers}
  }

  if (level === undefined) {
    return {...state, childrenWithoutLevel: state.childrenWithoutLevel - 1}
  }
  const childLayers = new Map(state.childLayers)
  const count = childLayers.get(level) ?? 0
  if (count <= 1) childLayers.delete(level)
  else childLayers.set(level, count - 1)
  return {...state, childLayers}
}
