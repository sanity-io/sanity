import {PortalProvider as LegacyPortalProvider} from '@sanity/ui'
import {type ReactNode} from 'react'

/**
 * Transitional bridge for the code that still renders with `@sanity/ui` v4: its `Portal` renders
 * into the element of the nearest v4 `PortalProvider`, which is `document.body` or a pane. Under a
 * modal kit `Dialog` that element is inert and below the top layer, so a v4 popover or menu opened
 * from inside the dialog could neither be seen nor pressed. The `Dialog` gives v4 portals an
 * element inside itself. Delete this file, and its use in `Dialog`, once nothing imports
 * `@sanity/ui`.
 */
export function LegacyPortalBridge(props: {children: ReactNode; element: HTMLElement | null}) {
  return <LegacyPortalProvider element={props.element}>{props.children}</LegacyPortalProvider>
}
