import {
  // oxlint-disable-next-line eslint/no-restricted-imports -- the kit is imported relatively into the one `sanity` bundle, so its contexts cannot be duplicated
  createContext,
  type ReactNode,
  type ReactPortal,
  use,
  useMemo,
} from 'react'
import {createPortal} from 'react-dom'

import {BridgePortalProvider} from '../legacyBridge'

/** @public */
export interface PortalContextValue {
  version: 0.0
  boundaryElement: HTMLElement | null
  element: HTMLElement | null
  elements?: Record<string, HTMLElement | null | undefined>
  /**
   * The portal this one sits inside: a `Dialog` provides its own, so the portal of the surface the
   * dialog opened from is reachable from the code inside the dialog.
   * @internal
   */
  outer?: PortalContextValue
}

const DEFAULT_PORTAL: PortalContextValue = {
  boundaryElement: null,
  element: null,
  version: 0.0,
}

const PortalContext = createContext<PortalContextValue>(DEFAULT_PORTAL)

/** @public */
export interface PortalProviderProps {
  boundaryElement?: HTMLElement | null
  children: ReactNode
  element?: HTMLElement | null
  /** @beta */
  __unstable_elements?: Record<string, HTMLElement | null | undefined>
  /** @internal The portal this one sits inside, set by `Dialog`. */
  outer?: PortalContextValue
}

/** Where `Portal` renders its children, for the code that portals outside of a popup. */
export function PortalProvider(props: PortalProviderProps) {
  const {boundaryElement = null, children, element = null, __unstable_elements, outer} = props
  const value = useMemo<PortalContextValue>(
    () => ({boundaryElement, element, elements: __unstable_elements, outer, version: 0.0}),
    [__unstable_elements, boundaryElement, element, outer],
  )
  return (
    <PortalContext value={value}>
      <BridgePortalProvider element={element} elements={__unstable_elements}>
        {children}
      </BridgePortalProvider>
    </PortalContext>
  )
}

/** @public */
export function usePortal(): PortalContextValue {
  return use(PortalContext)
}

/** @public */
export interface PortalProps {
  children: ReactNode
  /** @beta */
  __unstable_name?: string
}

/**
 * Renders its children into the provider's element, or `document.body`. Popovers, menus, tooltips
 * and dialogs don't use it: the UI SDK renders them in place, in the browser's top layer.
 */
export function Portal(props: PortalProps): ReactPortal | null {
  const {children, __unstable_name: name} = props
  const {element, elements} = usePortal()
  if (typeof document === 'undefined') return null
  const target = (name ? elements?.[name] : undefined) ?? element ?? document.body
  return createPortal(children, target)
}
