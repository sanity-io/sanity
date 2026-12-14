import {type RefAttributes, Suspense} from 'react'

import {createLazyComponent} from '../../core/components/lazy/createLazyComponent'
import {type TooltipProps} from './Tooltip'

const TooltipImplementation = createLazyComponent<TooltipProps & RefAttributes<HTMLDivElement>>(
  () => import('./Tooltip.lazy'),
)

/**
 * The `Tooltip` of `ui-components`, loaded on first render, for components that the `sanity` entry
 * (and so the login screen) imports statically: the Base UI tooltip behind it is not part of the
 * graph a studio downloads before sign-in. The child renders at once, without its tooltip, until
 * the implementation has loaded. Code that is only loaded after sign-in imports `Tooltip`.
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
