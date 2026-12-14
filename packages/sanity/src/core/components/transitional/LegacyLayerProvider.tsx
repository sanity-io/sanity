import {type ReactNode} from 'react'

import {useMediaIndex} from '../../../ui-components/hooks/useMediaQuery'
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
  const mediaIndex = useMediaIndex()
  const value = zIndex[zOffsetKey]
  // A list of offsets is a v4 responsive value: entry N applies from breakpoint N up
  const zOffset = Array.isArray(value)
    ? (value[Math.min(mediaIndex, value.length - 1)] ?? 0)
    : value

  return <LayerProvider zOffset={zOffset}>{children}</LayerProvider>
}
