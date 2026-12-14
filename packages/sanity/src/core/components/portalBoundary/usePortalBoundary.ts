import {usePortal} from '@sanity/ui'
import {use} from 'react'
import {PortalBoundaryContext} from 'sanity/_singletons'

import {usePortal as useStudioPortal} from '../../astryx/layer/usePortal'

/**
 * The boundary declared by the nearest {@link PortalBoundaryProvider}, provided the caller still
 * renders into the portal it was declared for. Returns `null` when no surface has declared a
 * boundary, or when an intermediate `PortalProvider` (a custom input's body-level dialog) has
 * moved the caller's portaled content out of that surface — the boundary then no longer describes
 * where the content is visible. A surface whose portal target has not mounted yet declares
 * nothing.
 *
 * @internal
 */
export function usePortalBoundary(): HTMLElement | null {
  const declared = use(PortalBoundaryContext)
  // Studio UI stack eval (Astryx arm): while the port is under way, a surface may declare its portal
  // through either the v4 or the gap kit's `PortalProvider`; the v4 read leaves with v4 in phase D
  const {element: portalElement} = usePortal()
  const {element: studioPortalElement} = useStudioPortal()

  if (
    !declared?.portalElement ||
    (declared.portalElement !== portalElement && declared.portalElement !== studioPortalElement)
  ) {
    return null
  }

  return declared.element
}
