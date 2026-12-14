// Eval-only scaffolding for arm 4, deleted with `V4ThemeBridge` in phase D: the components not
// ported yet render their `@sanity/ui` v4 popovers into the v4 portal element. A modal dialog makes
// everything outside it inert, so the dialog wrapper points that portal into the dialog.
import {PortalProvider} from '@sanity/ui'
import {type ReactNode} from 'react'

/** @internal */
export function V4PortalBridge({
  children,
  element,
}: {
  children: ReactNode
  element: HTMLElement | null
}) {
  return <PortalProvider element={element}>{children}</PortalProvider>
}
