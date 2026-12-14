import {type ComponentProps} from 'react'

import {LayerProvider} from './LayerProvider'
import {useLayer} from './useLayer'

/** @internal */
export interface LayerProps extends ComponentProps<'div'> {
  /** Added to the parent layer's z-index. */
  zOffset?: number
}

function LayerElement({style, ...rest}: ComponentProps<'div'>) {
  const {zIndex} = useLayer()
  return <div data-ui="Layer" {...rest} style={{position: 'relative', zIndex, ...style}} />
}

/**
 * A positioned `div` that opens a new `LayerProvider` and takes its z-index.
 *
 * @internal
 */
export function Layer({zOffset, ...rest}: LayerProps) {
  return (
    <LayerProvider zOffset={zOffset}>
      <LayerElement {...rest} />
    </LayerProvider>
  )
}
