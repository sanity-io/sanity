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
  const offset = zIndex[zOffsetKey]
  // The layer does not take an offset per breakpoint, so a responsive offset uses its first value
  const zOffset = Array.isArray(offset) ? offset[0] : offset

  return <LayerProvider zOffset={zOffset}>{children}</LayerProvider>
}
