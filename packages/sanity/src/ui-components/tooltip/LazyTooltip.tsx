import {type ComponentType, type RefAttributes, useEffect, useSyncExternalStore} from 'react'

import {type TooltipProps} from './Tooltip'

type TooltipComponent = ComponentType<TooltipProps & RefAttributes<HTMLDivElement>>

let Resolved: TooltipComponent | undefined
let pending: Promise<void> | undefined
const listeners = new Set<() => void>()

function load(): void {
  if (Resolved || pending) return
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

function subscribe(listener: () => void): () => void {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

function isLoaded(): boolean {
  return Resolved !== undefined
}

/**
 * The `Tooltip` of `ui-components`, loaded on first render, for components that the `sanity` entry
 * (and so the login screen) imports statically: the Base UI tooltip behind it is not part of the
 * graph a studio downloads before sign-in. The child renders at once, without its tooltip, until
 * the implementation has loaded. Code that is only loaded after sign-in imports `Tooltip`.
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
    if (!loaded) load()
  }, [loaded])

  if (!loaded || !Resolved) return props.children
  return <Resolved {...props} />
}
