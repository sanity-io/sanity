import {PortalProvider as LegacyPortalProvider} from '@sanity/ui'
import {type ReactNode} from 'react'

import {PortalProvider} from '../../../ui-kit'

/**
 * Provides one portal target to both the Studio UI kit and the `@sanity/ui` v4 components that
 * are not ported yet, so that a surface declares one place for everything it portals, whichever
 * library the component that portals it comes from.
 *
 * This component should only be used by core Sanity packages.
 * @internal
 */
export function BridgedPortalProvider({
  children,
  element,
  elements,
}: {
  children: ReactNode
  element: HTMLElement | null
  elements?: Record<string, HTMLElement | null | undefined>
}) {
  return (
    <PortalProvider __unstable_elements={elements} element={element}>
      <LegacyPortalProvider __unstable_elements={elements} element={element}>
        {children}
      </LegacyPortalProvider>
    </PortalProvider>
  )
}
