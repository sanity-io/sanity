import {
  type ReactElement,
  type ReactNode,
  use,
  useMemo,
  useState,
  useSyncExternalStore,
} from 'react'
import {createPortal} from 'react-dom'
import {KitPortalContext, type PortalContextValue} from 'sanity/_singletons'

import {inlinePortal} from './Portal.css'

/** @internal */
export type {PortalContextValue}

/** @internal */
export interface PortalProviderProps {
  /** The element `Portal` renders into. Defaults to `document.body`. */
  element?: HTMLElement | null
  boundaryElement?: HTMLElement | null
  /** Further portal elements, picked with `<Portal __unstable_name="…">` or `portal="…"` */
  __unstable_elements?: Record<string, HTMLElement | null | undefined>
  children?: ReactNode
}

/** @internal */
export interface PortalProps {
  children?: ReactNode
  __unstable_name?: string
}

function subscribeNever(): () => void {
  return () => {}
}

function getBody(): HTMLElement {
  return document.body
}

function getNoBody(): null {
  return null
}

/**
 * Sets the element `Portal`, and every popup of the kit, renders into. Falls back to
 * `document.body`.
 *
 * @internal
 */
export function PortalProvider(props: PortalProviderProps): React.JSX.Element {
  const {boundaryElement, children, element, __unstable_elements: elements} = props
  const fallbackElement = useSyncExternalStore(subscribeNever, getBody, getNoBody)
  const resolvedElement = element || fallbackElement

  const value = useMemo<PortalContextValue>(
    () => ({
      version: 0,
      boundaryElement: boundaryElement || null,
      element: resolvedElement,
      elements,
    }),
    [boundaryElement, elements, resolvedElement],
  )

  return <KitPortalContext value={value}>{children}</KitPortalContext>
}

/** @internal */
export function usePortal(): PortalContextValue {
  const value = use(KitPortalContext)
  if (value.version !== 0) throw new Error('usePortal(): the context value is not compatible')
  return value
}

/**
 * The element a portal renders into: the named element when `name` is given, otherwise the
 * context's element, with the `default` named element as the fallback of both. Components that
 * reason about where their portal'd content ends up (a dialog scoping its focus handling to it)
 * resolve it through this function as well, so that they cannot disagree with `Portal`.
 *
 * @internal
 */
export function resolvePortalElement(
  portal: PortalContextValue,
  name?: string,
): HTMLElement | null {
  return (name ? portal.elements?.[name] : portal.element) || portal.elements?.default || null
}

/**
 * The element a popup of the kit renders into: the portal element of the closest `PortalProvider`
 * (or `document.body`), or the one named by `portal`.
 *
 * @internal
 */
export function usePortalContainer(portalProp?: boolean | string): HTMLElement | null {
  const portal = usePortal()
  return resolvePortalElement(portal, typeof portalProp === 'string' ? portalProp : undefined)
}

/**
 * Where a popup renders: the portal element of `usePortalContainer`, or, for `portal={false}`, an
 * element in place, as `@sanity/ui` renders it. Render `inline` next to the component's own
 * element when it is not `null`; `container` is `null` until the element has mounted.
 *
 * @internal
 */
export function usePopupContainer(portalProp?: boolean | string): {
  container: HTMLElement | null
  inline: ReactElement | null
} {
  const portalContainer = usePortalContainer(portalProp)
  const [inlineElement, setInlineElement] = useState<HTMLElement | null>(null)

  if (portalProp !== false) return {container: portalContainer, inline: null}
  return {
    container: inlineElement,
    inline: <span className={inlinePortal} data-ui="PopupPortal" ref={setInlineElement} />,
  }
}

/**
 * Renders its children into the element of the closest `PortalProvider`.
 *
 * @internal
 */
export function Portal(props: PortalProps): React.JSX.Element | null {
  const {children, __unstable_name: name} = props
  const portal = usePortal()
  const portalElement = resolvePortalElement(portal, name)
  if (!portalElement) return null
  return createPortal(children, portalElement)
}
