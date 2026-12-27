import {type ComponentType, Fragment, useMemo} from 'react'

import {useWorkspace} from '../../studio/workspace'
import {createRenderCallback} from '../../util/createRenderCallback'
import {flattenConfig} from '../flattenConfig'
import {type PluginOptions} from '../types'

const emptyRender = () => <Fragment />

function _createMiddlewareComponent<T extends {}>(
  DefaultComponent: ComponentType<T>,
  middlewareComponents: ComponentType<T>[],
): ComponentType<T> {
  // Build the chain once per component composition so `renderDefault` stays referentially
  // stable across re-renders instead of invalidating React Compiler memoization in consumers.
  let next = createRenderCallback(DefaultComponent)

  for (const Middleware of middlewareComponents) {
    // As we progress through the chain, the meaning of "renderDefault" changes.
    // At a given layer in the chain, the _next_ layer is the "default".
    const renderDefault = next

    // Here we replace `next` so that the _previous_ layer may use this as its _next_.
    next = (props) => <Middleware {...props} renderDefault={renderDefault} />
  }

  function MiddlewareComponent(outerProps: T) {
    return next({
      ...outerProps,
      // NOTE: it's safe to pass the empty render function, since it'll be overwritten in the next step (above).
      // NOTE: it's important that the default component does not use `renderDefault`, since it will
      // get the `emptyRender` callback will be passed when the middleware stack is empty.
      renderDefault: emptyRender,
    })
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
