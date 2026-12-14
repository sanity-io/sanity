// The kit's only `@sanity/ui` import, removed with the last v4 consumer. While both libraries render,
// the kit's portal provider also provides v4's, so v4 descendants see it, and the kit's boundary lives
// in v4's context only. v4's `usePortal` throws outside a provider, so a kit `usePortal` below an
// unported v4 `PortalProvider` still sees the nearest kit provider.
import {
  BoundaryElementProvider as LegacyBoundaryElementProvider,
  PortalProvider as LegacyPortalProvider,
  useBoundaryElement as useLegacyBoundaryElement,
} from '@sanity/ui'
import {type ReactNode} from 'react'

export function BridgePortalProvider(props: {
  children: ReactNode
  element: HTMLElement | null
  elements?: Record<string, HTMLElement | null | undefined>
}) {
  const {children, element, elements} = props
  return (
    <LegacyPortalProvider element={element} __unstable_elements={elements}>
      {children}
    </LegacyPortalProvider>
  )
}

export function BridgeBoundaryElementProvider(props: {
  children: ReactNode
  element: HTMLElement | null
}) {
  return (
    <LegacyBoundaryElementProvider element={props.element}>
      {props.children}
    </LegacyBoundaryElementProvider>
  )
}

/** The nearest boundary element, `null` (the viewport) outside any provider. */
export function useBridgedBoundaryElement(): HTMLElement | null {
  return useLegacyBoundaryElement().element
}
