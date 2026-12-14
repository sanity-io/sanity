// oxlint-disable-next-line no-restricted-imports -- the gap kit lives under core/astryx and cannot add to `_singletons`; the portal context is only read by the kit
import {createContext} from 'react'

/** @internal */
export interface PortalContextValue {
  version: 0
  /** The boundary a portal should stay inside. Only set by the deprecated `boundaryElement` prop. */
  boundaryElement: HTMLElement | null
  /** The element a `Portal` renders into. `document.body` outside a provider. */
  element: HTMLElement | null
  /** Named portal elements, for `<Portal __unstable_name="…">`. */
  elements?: Record<string, HTMLElement | null | undefined>
}

let defaultPortalElement: HTMLElement | null = null

/** The `<div data-portal>` portals render into outside any provider, created on first use. */
function getDefaultPortalElement(): HTMLElement | null {
  if (typeof document === 'undefined') return null
  if (!defaultPortalElement) {
    defaultPortalElement = document.createElement('div')
    defaultPortalElement.setAttribute('data-portal', '')
    document.body.appendChild(defaultPortalElement)
  }
  return defaultPortalElement
}

/**
 * Outside any provider, portals render into a `<div data-portal>` that is appended to
 * `document.body` the first time something reads it. `PortalProvider` given no element uses
 * `document.body` instead.
 *
 * @internal
 */
export const PortalContext = createContext<PortalContextValue>({
  version: 0,
  boundaryElement: null,
  get element() {
    return getDefaultPortalElement()
  },
})
