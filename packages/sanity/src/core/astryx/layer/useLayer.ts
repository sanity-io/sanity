import {use} from 'react'

import {LayerContext, type LayerContextValue} from './layerContext'

/** The layer context, or `null` outside a `LayerProvider`. */
export function useOptionalLayer(): LayerContextValue | null {
  return use(LayerContext)
}

/**
 * The layer the component renders in: its `zIndex`, its `level`, and `isTopLayer`, which is `true`
 * while nothing is open on top of it. Use `isTopLayer` to ignore Escape or a click outside while a
 * nested popover or dialog owns them.
 *
 * Must be called below a `LayerProvider`, and throws otherwise.
 *
 * @internal
 */
export function useLayer(): LayerContextValue {
  const value = use(LayerContext)
  if (!value) {
    throw new Error(
      'useLayer(): components using `useLayer()` should be wrapped in a <LayerProvider>.',
    )
  }
  return value
}
