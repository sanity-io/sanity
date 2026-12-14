import {LayerProvider} from '@sanity/ui'
import {type ReactNode} from 'react'

import {LayerProvider as StudioLayerProvider} from '../../astryx/layer/LayerProvider'
import {type ZIndexContextValue} from '../zOffsets/types'
import {useZIndex} from '../zOffsets/useZIndex'

/** @internal */
export type ZIndexContextValueKey = keyof ZIndexContextValue

/**
 * This component should only be used by core Sanity packages.
 * @internal
 */
export function LegacyLayerProvider({
  children,
  zOffset: zOffsetKey,
}: {
  children: ReactNode
  zOffset: ZIndexContextValueKey
}) {
  const zIndex = useZIndex()
  const zOffset = zIndex[zOffsetKey]

  // Studio UI stack eval (Astryx arm): both layer contexts while ported and unported layers mix;
  // the v4 one leaves with v4 in phase D
  return (
    <LayerProvider zOffset={zOffset}>
      <StudioLayerProvider zOffset={zOffset}>{children}</StudioLayerProvider>
    </LayerProvider>
  )
}
