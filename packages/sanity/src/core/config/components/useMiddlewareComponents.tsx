import {type ComponentType, useMemo} from 'react'

import {useWorkspace} from '../../studio/workspace'
import {flattenConfig} from '../flattenConfig'
import {type PluginOptions} from '../types'
import {composeComponents} from './composeComponents'

function _createMiddlewareComponent<T extends {}>(
  DefaultComponent: ComponentType<T>,
  middlewareComponents: ComponentType<T>[],
): ComponentType<T> {
  // The last middleware is the outermost layer, and each layer's `renderDefault` renders the
  // layer below it, down to the default component (typically Sanity's component).
  const render = composeComponents(DefaultComponent, middlewareComponents)
  function MiddlewareComponent(props: T) {
    return render(props)
  }
  return MiddlewareComponent
}

/**
 * @internal
 * This hook returns a component based on the Components API middleware chain.
 *
 * - The `pick` function is used to select a component from the provided plugin options in the configuration.
 * - The `defaultComponent` is the default component that gets rendered with `renderDefault`.
 *   The `renderDefault` function is added to the props of the middleware components so that they can render the default
 *   component and continue the middleware chain.
 *
 * The returned component has no Suspense boundary of its own. Middleware is often `lazy()`, so
 * the render site wraps it in `<Suspense>` with a fallback shaped like the component it stands in
 * for. Form nodes are the exception: they suspend up to the nearest boundary, which is the one
 * the default components put around each field member and array item (`FormNodeSuspense`), the
 * Portable Text editor's per-block boundary, or, for the root input, the one `FormBuilder` keeps
 * around the whole form.
 *
 * @example
 * Example usage of:
 *
 * ```ts
 *  const StudioLayout = useMiddlewareComponents({
 *   pick: (plugin) => plugin.studio?.components?.layout,
 *   defaultComponent: StudioLayout,
 *  })
 *
 * return (
 *   <Suspense fallback={<LoadingBlock />}>
 *     <StudioLayout />
 *   </Suspense>
 * )
 *```
 */
export function useMiddlewareComponents<T extends {}>(props: {
  pick: (plugin: PluginOptions) => ComponentType<T>
  defaultComponent: ComponentType<T>
}): ComponentType<T> {
  const {options} = useWorkspace().__internal
  const {defaultComponent, pick} = props

  return useMemo(() => {
    // Flatten the config tree into a list of configs
    const flattened = [...flattenConfig(options, [])]

    // Since the middleware chain is executed backwards, we need to reverse the list of configs here.
    // This is important because we want the order of the Components API to be consistent with the order of the other APIs.
    flattened.reverse()

    // Pick the middleware components from the configs
    const pickedComponents = flattened.map(({config}) => pick(config))

    // Since we try to pick the components in all configs, some results may be undefined.
    // Therefore, we filter these values out before passing the result to the middleware creator.
    const result = pickedComponents.filter(Boolean)

    // Create the middleware component
    return _createMiddlewareComponent(defaultComponent, result)
  }, [defaultComponent, options, pick])
}
