import {use} from 'react'
import {PortalContext, type PortalContextValue} from 'sanity/_singletons'

/**
 * Reads the nearest `PortalProvider`. Outside any provider the target is `document.body`, or
 * `null` during server rendering.
 *
 * @internal
 */
export function usePortal(): PortalContextValue {
  const context = use(PortalContext)
  if (context?.element || context?.elements) return context
  return {
    element: typeof document === 'undefined' ? null : document.body,
    elements: context?.elements,
  }
}
