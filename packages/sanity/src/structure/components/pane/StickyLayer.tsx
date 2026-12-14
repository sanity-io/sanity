import {Box, type BoxProps} from '@sanity/ui'

import {LayerProvider} from '../../../ui-components/layer/LayerProvider'
import {useLayer} from '../../../ui-components/layer/useLayer'

type StickyLayerProps = Omit<BoxProps, 'as' | 'position' | 'zIndex'>

function StickyLayerElement(props: StickyLayerProps) {
  const {zIndex} = useLayer()
  return <Box data-ui="Layer" {...props} position="sticky" zIndex={zIndex} />
}

/**
 * A layer that sticks to the edge of its scroll container: `Layer` takes its position from an
 * inline style, which a sticky pane header or footer cannot override with a class.
 */
export function StickyLayer({zOffset, ...props}: StickyLayerProps & {zOffset?: number}) {
  return (
    <LayerProvider zOffset={zOffset}>
      <StickyLayerElement {...props} />
    </LayerProvider>
  )
}
