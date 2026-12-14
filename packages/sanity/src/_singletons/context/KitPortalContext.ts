import {createContext} from 'react'

import type {PortalContextValue} from '../../kit/overlays/Portal'

/** @internal */
export const KitPortalContext = createContext<PortalContextValue>({
  boundaryElement: null,
  element: null,
  version: 0.0,
})
