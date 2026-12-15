import {type ReactNode, use, useCallback, useEffect, useMemo, useReducer} from 'react'
import {KitLayerContext, type LayerContextValue} from 'sanity/_singletons'

import {useMediaIndexWhen} from '../hooks/useMediaIndex'
import {LegacyLayerBridge, useLegacyParentLayer} from './LegacyLayerBridge'

/** @internal */
export type {LayerContextValue}

interface LayerState {
  childLayers: Map<number, number>
  childrenWithoutLevel: number
}

type LayerAction = {type: 'child/register' | 'child/unregister'; level: number | undefined}

const INITIAL_LAYER_STATE: LayerState = {childLayers: new Map(), childrenWithoutLevel: 0}

function layerReducer(state: LayerState, action: LayerAction): LayerState {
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
  if (count === 1) {
    childLayers.delete(level)
  } else {
    childLayers.set(level, count - 1)
  }
  return {...state, childLayers}
}

/** @internal */
export interface LayerProviderProps {
  /**
   * Whether the layer is stacked on its parent. An inactive layer has a z-index and gives its
   * children `useLayer()`, but is not registered with the layers above it: it does not stop them
   * from being the top layer, which is what Escape and outside press handling key on. For content
   * that stays mounted while it is closed.
   *
   * @defaultValue true
   */
  active?: boolean
  /**
   * The z-index this layer adds to its parent's. One value per media breakpoint: the entry for the
   * breakpoint the viewport has reached applies, and the last entry covers the larger ones.
   */
  zOffset?: number | number[]
  children?: ReactNode
}

const EMPTY_OFFSETS: number[] = [0]

function toArray(value: number | number[] | undefined): number[] {
  if (value === undefined) return EMPTY_OFFSETS
  return Array.isArray(value) ? value : [value]
}

/**
 * Stacks its content above the parent layer. Each provider registers with every ancestor, so that
 * only the layer with nothing stacked on top of it reports `isTopLayer`, which is what Escape
 * handling keys on.
 *
 * @internal
 */
export function LayerProvider(props: LayerProviderProps): React.JSX.Element {
  const {active = true, children, zOffset: zOffsetProp = 0} = props
  const parent = use(KitLayerContext)
  const legacyParent = useLegacyParentLayer()
  const parentRegisterChild = parent?.registerChild
  const level = (parent?.level ?? 0) + 1

  const zOffset = toArray(zOffsetProp)
  // Only an offset per breakpoint depends on the viewport, and only a layer that is on top of its
  // parent needs to follow it: the closed overlays of a page are all inactive layers
  const mediaIndex = Math.min(useMediaIndexWhen(active && zOffset.length > 1), zOffset.length - 1)
  const offset = zOffset[mediaIndex] ?? 0
  // Inside a v4 layer of a plugin (a dialog, say) the kit layer stacks on whichever is higher
  const parentZIndex = Math.max(parent?.zIndex ?? 0, legacyParent?.zIndex ?? 0)
  const zIndex = parent || legacyParent ? parentZIndex + offset : offset

  const [{childLayers, childrenWithoutLevel}, dispatch] = useReducer(
    layerReducer,
    INITIAL_LAYER_STATE,
  )
  const size = childLayers.size + childrenWithoutLevel
  const isTopLayer = size === 0

  const registerChild = useCallback(
    (childLevel?: number) => {
      const disposeParent = parentRegisterChild?.(childLevel)
      dispatch({type: 'child/register', level: childLevel})
      return () => {
        dispatch({type: 'child/unregister', level: childLevel})
        disposeParent?.()
      }
    },
    [parentRegisterChild],
  )

  useEffect(
    () => (active ? parentRegisterChild?.(level) : undefined),
    [active, level, parentRegisterChild],
  )

  const value = useMemo<LayerContextValue>(
    () => ({version: 0, isTopLayer, level, registerChild, size, zIndex}),
    [isTopLayer, level, registerChild, size, zIndex],
  )

  return (
    <KitLayerContext value={value}>
      <LegacyLayerBridge
        active={active}
        level={Math.max(level, (legacyParent?.level ?? 0) + 1)}
        zIndex={zIndex}
      >
        {children}
      </LegacyLayerBridge>
    </KitLayerContext>
  )
}
