import {use} from 'react'
import {LayerContext, type LayerContextValue} from 'sanity/_singletons'

const ROOT_LAYER: LayerContextValue = {
  isTopLayer: true,
  level: 0,
  registerChild: () => () => undefined,
  size: 1,
  zIndex: 0,
}

/**
 * Reads the nearest `LayerProvider`. Outside any provider it reports the root layer, which is
 * always the top layer.
 *
 * @internal
 */
export function useLayer(): LayerContextValue {
  return use(LayerContext) ?? ROOT_LAYER
}
