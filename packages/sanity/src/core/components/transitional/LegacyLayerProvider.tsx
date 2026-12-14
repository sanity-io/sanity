import {type ReactNode} from 'react'

import {LayerProvider} from '../../../ui-components/layer/LayerProvider'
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
  const value = zIndex[zOffsetKey]
  // A list of offsets is a v4 responsive value. The layer takes the one for the smallest viewport.
  const zOffset = Array.isArray(value) ? (value[0] ?? 0) : value

  return <LayerProvider zOffset={zOffset}>{children}</LayerProvider>
}
