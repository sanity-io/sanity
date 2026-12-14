import {use} from 'react'
import {PortalBoundaryContext} from 'sanity/_singletons'

import {type PortalContextValue, usePortal} from '../../../kit'

/**
 * The boundary declared by the nearest {@link PortalBoundaryProvider}, provided the caller still
 * renders into the portal it was declared for. Returns `null` when no surface has declared a
 * boundary, or when an intermediate `PortalProvider` (a custom input's body-level dialog) has
 * moved the caller's portaled content out of that surface — the boundary then no longer describes
 * where the content is visible. A `Dialog` doesn't move it: it is a modal over the surface, so the
 * surface's boundary still describes where the popovers that escape it are visible. A surface
 * whose portal target has not mounted yet declares nothing.
 *
 * @internal
 */
export function usePortalBoundary(): HTMLElement | null {
  const declared = use(PortalBoundaryContext)
  const portal = usePortal()

  if (!declared?.portalElement) return null

  // A `Dialog` renders into its own portal host, inside the portal of the surface it opened from.
  // Any other `PortalProvider` has no `outer`, so it ends the walk: it has moved the content.
  for (let current: PortalContextValue | undefined = portal; current; current = current.outer) {
    if (current.element === declared.portalElement) return declared.element
  }

  return null
}
