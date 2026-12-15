import {type ComponentType, type RefAttributes, useEffect, useSyncExternalStore} from 'react'

import {attachReferenceRef} from '../../ui-kit/overlays/referenceRef'
import {type TooltipProps} from './Tooltip'

type TooltipComponent = ComponentType<TooltipProps & RefAttributes<HTMLDivElement>>

let Resolved: TooltipComponent | undefined
let pending: Promise<void> | undefined
const listeners = new Set<() => void>()

function load(): Promise<void> {
  if (Resolved) return Promise.resolve()
  if (!pending) {
    pending = import('./Tooltip.lazy').then(
      (module) => {
        Resolved = module.default
        for (const listener of listeners) listener()
        return undefined
      },
      () => {
        // Without the implementation the child keeps rendering on its own; a later render retries
        pending = undefined
      },
    )
  }
  return pending
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

function isLoaded(): boolean {
  return Resolved !== undefined
}

/**
 * Starts loading the tooltip implementation. Once it has loaded, a `LazyTooltip` renders the
 * tooltip in its first render, instead of showing its child alone and mounting the tooltip (and
 * with it the child, one level deeper) when the chunk arrives. Call it from code that only runs
 * after sign-in.
 *
 * @internal
 */
export function preloadLazyTooltip(): Promise<void> {
  return load()
}

/**
 * The `Tooltip` of `ui-components`, loaded on first render, for components that the `sanity` entry
 * (and so the login screen) imports statically: the Base UI tooltip behind it is not part of the
 * graph a studio downloads before sign-in. The child renders at once, without its tooltip, until
 * the implementation has loaded, unless `preloadLazyTooltip` has run. Code that is only loaded
 * after sign-in imports `Tooltip`.
 *
 * There is deliberately no `Suspense` boundary here: a child that suspends (a lazy icon) has to
 * reach the boundary above, as it does under the eager `Tooltip`. Catching it here, with the child
 * as the fallback, made `CollapseTabList` hide and reveal its items without end.
 *
 * @internal
 */
export function LazyTooltip(props: TooltipProps & RefAttributes<HTMLDivElement>) {
  const loaded = useSyncExternalStore(subscribe, isLoaded, isLoaded)

  useEffect(() => {
    if (!loaded) void load()
  }, [loaded])

  if (!loaded || !Resolved) {
    // A `Popover` around the tooltip anchors to the child, so the child takes the popover's ref
    return props.children ? attachReferenceRef(props.children, props) : props.children
  }
  return <Resolved {...props} />
}
