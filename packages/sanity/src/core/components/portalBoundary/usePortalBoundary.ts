import {use} from 'react'
import {PortalBoundaryContext} from 'sanity/_singletons'

import {usePortal} from '../../../ui-kit'

/**
 * The boundary declared by the nearest {@link PortalBoundaryProvider}, provided the caller still
 * renders into the kit portal it was declared for. Only the kit portal counts: under a
 * `BridgedPortalProvider` the v4 portal keeps pointing at the surface after a nested kit
 * `PortalProvider` has moved the content elsewhere.
 *
 * Returns `null` when no surface has declared a boundary, or when an intermediate `PortalProvider`
 * (a custom input's body-level dialog) has moved the caller's portaled content out of that
 * surface — the boundary then no longer describes where the content is visible. A surface whose
 * portal target has not mounted yet declares nothing.
 *
 * @internal
 */
export function usePortalBoundary(): HTMLElement | null {
  const declared = use(PortalBoundaryContext)
  const {element: portalElement} = usePortal()

  if (!declared?.portalElement) return null
  if (declared.portalElement !== portalElement) return null

  return declared.element
}
