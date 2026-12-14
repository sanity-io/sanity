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
  const zOffsetValue = zIndex[zOffsetKey]
  // `@sanity/ui` 5 layers do not take a responsive offset: the widest breakpoint's applies
  const zOffset = Array.isArray(zOffsetValue) ? zOffsetValue.at(-1) : zOffsetValue

  return <LayerProvider zOffset={zOffset}>{children}</LayerProvider>
}
