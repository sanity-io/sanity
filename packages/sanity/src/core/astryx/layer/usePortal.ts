import {use} from 'react'

import {PortalContext, type PortalContextValue} from './portalContext'

/**
 * The element portals render into, and any named ones, as set by the nearest `PortalProvider`.
 *
 * @internal
 */
export function usePortal(): PortalContextValue {
  return use(PortalContext)
}
