import {usePortal as useLegacyPortal} from '@sanity/ui'
import {use} from 'react'
import {PortalBoundaryContext} from 'sanity/_singletons'

import {usePortal} from '../../../ui-kit'

/**
 * The boundary declared by the nearest {@link PortalBoundaryProvider}, provided the caller still
 * renders into the portal it was declared for. A surface may declare the target of the Studio UI
 * kit's `PortalProvider` or of the `@sanity/ui` v4 one that components not ported yet render
 * through (the Portable Text editor): the caller is inside the surface when either matches.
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
  const {element: legacyPortalElement} = useLegacyPortal()

  if (!declared?.portalElement) return null
  if (declared.portalElement !== portalElement && declared.portalElement !== legacyPortalElement) {
    return null
  }

  return declared.element
}
