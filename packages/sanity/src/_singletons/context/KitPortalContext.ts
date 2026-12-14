import {createContext} from 'react'

/**
 * The value `usePortal()` of the Studio UI kit returns.
 *
 * @internal
 */
export interface PortalContextValue {
  version: 0.0
  boundaryElement: HTMLElement | null
  /** The element `Portal` renders into */
  element: HTMLElement | null
  /** Named portal elements (`<Portal __unstable_name="…">`, `portal="…"`) */
  elements?: Record<string, HTMLElement | null | undefined>
}

let fallbackElement: HTMLElement | null = null

/** Without a `PortalProvider` everything portals into one `div` appended to `document.body` */
function getFallbackElement(): HTMLElement | null {
  if (typeof document === 'undefined') return null
  if (!fallbackElement || !fallbackElement.isConnected) {
    fallbackElement = document.createElement('div')
    fallbackElement.setAttribute('data-portal', '')
    document.body.appendChild(fallbackElement)
  }
  return fallbackElement
}

/**
 * Context of the Studio UI kit's portals (`PortalProvider`, `Portal`).
 *
 * @internal
 */
export const KitPortalContext = createContext<PortalContextValue>({
  version: 0,
  boundaryElement: null,
  get element() {
    return getFallbackElement()
  },
})
