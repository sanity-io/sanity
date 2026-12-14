import {use} from 'react'
import {PortalContext, type PortalContextValue} from 'sanity/_singletons'

/**
 * Reads the nearest `PortalProvider`. Inside a provider whose element is still `null` (a ref that
 * hasn't attached yet), portals render nothing rather than falling back to the body. Outside any
 * provider the target is `document.body`, or `null` during server rendering.
 *
 * @internal
 */
export function usePortal(): PortalContextValue {
  const context = use(PortalContext)
  if (context) return context
  return {element: typeof document === 'undefined' ? null : document.body}
}
