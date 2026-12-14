import * as stylex from '@stylexjs/stylex'
import {type ReactNode, type ReactPortal, use, useMemo} from 'react'
import {createPortal} from 'react-dom'
import {KitPortalContext, KitRootContext} from 'sanity/_singletons'

import {BridgePortalProvider} from '../legacyBridge'
import {KitRoot} from '../primitives/KitRoot'

const styles = stylex.create({
  // The root only sets custom properties and the colour scheme, so it takes no part in layout
  contents: {display: 'contents'},
})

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

/**
 * Where `Portal` renders its children, for the code that portals outside of a popup.
 * @internal
 */
export function PortalProvider(props: PortalProviderProps) {
  const {boundaryElement = null, children, element = null, __unstable_elements, outer} = props
  const value = useMemo<PortalContextValue>(
    () => ({boundaryElement, element, elements: __unstable_elements, outer, version: 0.0}),
    [__unstable_elements, boundaryElement, element, outer],
  )
  return (
    <KitPortalContext value={value}>
      <BridgePortalProvider element={element} elements={__unstable_elements}>
        {children}
      </BridgePortalProvider>
    </KitPortalContext>
  )
}

/** @internal */
export function usePortal(): PortalContextValue {
  return use(KitPortalContext)
}

/** @public */
export interface PortalProps {
  children: ReactNode
  /** @beta */
  __unstable_name?: string
}

/**
 * The element a portal target resolves to, one rule for `Portal`, `Dialog` and the popups' `portal`
 * prop, as v4's `resolvePortalElement`: the element registered under `name`, or the provider's
 * element without a name, and in both cases the element named `default` when that one is missing.
 * `null` when the provider holds none of them.
 *
 * With no provider at all the answer is `null` as well. v4 lazily created a host `div` in the
 * body for that case. Here a caller decides: `Portal` falls back to `document.body`, and a popup
 * or dialog stays where it is rendered, which is as visible, since the UI SDK shows both in the
 * browser's top layer.
 */
export function resolvePortalElement(
  portal: Pick<PortalContextValue, 'element' | 'elements'>,
  name?: string,
): HTMLElement | null {
  return (name ? portal.elements?.[name] : portal.element) || portal.elements?.default || null
}

/**
 * Renders its children into the element the portal provider resolves for `__unstable_name`, or
 * `document.body` when there is none. The body is outside the studio's `KitRoot`, so what lands
 * there is wrapped in a `display: contents` root of the same scheme and tone, which sets the card
 * variables, the focus ring and the badge colours again. Popovers, menus, tooltips and dialogs don't need it to show
 * above the page: the UI SDK renders them in the browser's top layer. A popup's `portal` prop only
 * moves its DOM node, through `usePopupContainer`.
 * @internal
 */
export function Portal(props: PortalProps): ReactPortal | null {
  const {children, __unstable_name: name} = props
  const portal = usePortal()
  const root = use(KitRootContext)
  if (typeof document === 'undefined') return null
  const element = resolvePortalElement(portal, name)
  if (element) return createPortal(children, element)
  return createPortal(
    <KitRoot scheme={root.ownScheme} tone={root.tone} syncDocument={false} xstyle={styles.contents}>
      {children}
    </KitRoot>,
    document.body,
  )
}

/**
 * The element a popup's `portal` prop names, resolved like `Portal`'s: the provider's element for
 * `true`, a named element for a string, and `default` when either is missing. Passed to the UI
 * SDK's `container`, which only moves the popup's DOM node: the popup is positioned from its anchor
 * and shown in the top layer wherever it sits. Code and tests that look for a popup inside a pane
 * rely on the node's location. `undefined` (the popup stays in place) for no `portal`, and when
 * nothing resolves.
 */
export function usePopupContainer(portal: unknown): HTMLElement | undefined {
  const context = usePortal()
  if (portal === true) return resolvePortalElement(context) ?? undefined
  if (typeof portal === 'string') return resolvePortalElement(context, portal) ?? undefined
  return undefined
}
