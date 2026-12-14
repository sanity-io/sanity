import {type ReactNode, useCallback, useEffect, useMemo, useReducer} from 'react'

import {useMediaIndex} from '../hooks/useMediaIndex'
import {
  INITIAL_LAYER_STATE,
  LayerContext,
  type LayerContextValue,
  layerReducer,
} from './layerContext'
import {useOptionalLayer} from './useLayer'

/** @internal */
export interface LayerProviderProps {
  children?: ReactNode
  /**
   * Added to the `z-index` of the parent layer. An array gives one offset per breakpoint (the
   * first below the first breakpoint, see `useMediaIndex`).
   *
   * @defaultValue `0`
   */
  zOffset?: number | number[]
}

/**
 * Starts a layer: a level of stacked UI such as a popover or a dialog. Every `useLayer` below it
 * reads this layer's `zIndex` and whether anything is open on top of it. Nesting providers stacks
 * them.
 *
 * @internal
 */
export function LayerProvider({children, zOffset: zOffsetProp = 0}: LayerProviderProps) {
  const parent = useOptionalLayer()
  const parentRegisterChild = parent?.registerChild
  const level = (parent?.level ?? 0) + 1

  const zOffsets = Array.isArray(zOffsetProp) ? zOffsetProp : [zOffsetProp]
  const mediaIndex = Math.min(useMediaIndex(), zOffsets.length - 1)
  const zOffset = zOffsets[mediaIndex] ?? 0
  const zIndex = parent ? parent.zIndex + zOffset : zOffset

  const [{childLayers, childrenWithoutLevel}, dispatch] = useReducer(
    layerReducer,
    INITIAL_LAYER_STATE,
  )
  // Sibling layers share a level, so the map holds a count per level
  let size = childrenWithoutLevel
  for (const count of childLayers.values()) size += count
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

  useEffect(() => parentRegisterChild?.(level), [level, parentRegisterChild])

  const value = useMemo<LayerContextValue>(
    () => ({version: 0, isTopLayer, level, registerChild, size, zIndex}),
    [isTopLayer, level, registerChild, size, zIndex],
  )

  return <LayerContext value={value}>{children}</LayerContext>
}
