import {use} from 'react'
import {KitLayerContext, type LayerContextValue} from 'sanity/_singletons'

/**
 * The layer the caller renders in: its `zIndex`, `level`, and `isTopLayer`, which is `false` while
 * another layer is stacked on top of it.
 *
 * @internal
 */
export function useLayer(): LayerContextValue {
  const value = use(KitLayerContext)
  if (!value) throw new Error('useLayer(): missing context value')
  if (value.version !== 0) throw new Error('useLayer(): the context value is not compatible')
  return value
}
