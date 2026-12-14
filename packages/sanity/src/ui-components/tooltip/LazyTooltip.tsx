import {type RefAttributes, Suspense} from 'react'

import {createPreloadableLazyComponent} from '../../core/components/lazy/createLazyComponent'
import {type TooltipProps} from './Tooltip'

const TooltipImplementation = createPreloadableLazyComponent<
  TooltipProps & RefAttributes<HTMLDivElement>
>(() => import('./Tooltip.lazy'))

/**
 * Starts loading the tooltip implementation. Once it has loaded, a `LazyTooltip` renders the
 * tooltip in its first render, instead of showing its child alone and mounting the tooltip (and
 * with it the child, one level deeper) when the chunk arrives. Call it from code that only runs
 * after sign-in.
 *
 * @internal
 */
export function preloadLazyTooltip(): Promise<void> {
  return TooltipImplementation.preload()
}

/**
 * The `Tooltip` of `ui-components`, loaded on first render, for components that the `sanity` entry
 * (and so the login screen) imports statically: the Base UI tooltip behind it is not part of the
 * graph a studio downloads before sign-in. The child renders at once, without its tooltip, until
 * the implementation has loaded, unless `preloadLazyTooltip` has run. Code that is only loaded after sign-in imports `Tooltip`.
 *
 * @internal
 */
export function LazyTooltip(props: TooltipProps & RefAttributes<HTMLDivElement>) {
  return (
    <Suspense fallback={props.children}>
      <TooltipImplementation {...props} />
    </Suspense>
  )
}
