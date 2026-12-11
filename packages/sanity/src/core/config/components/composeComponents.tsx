import {type ComponentType, Fragment} from 'react'

/**
 * Renders a composition for the props it is called with. It is also the `renderDefault` that the
 * next component out receives.
 */
type RenderComposition<P> = (props: Omit<P, 'renderDefault'>) => React.JSX.Element

interface Composition<P> {
  render: RenderComposition<P>
  /** The compositions that wrap this one in another component, keyed by that component. */
  outer: WeakMap<object, Composition<never>>
}

const emptyRender = () => <Fragment />

const compositions = new WeakMap<object, Composition<never>>()

function composition<P extends {}>(
  cache: WeakMap<object, Composition<never>>,
  Component: ComponentType<P>,
  renderDefault: RenderComposition<P>,
): Composition<P> {
  const cached = cache.get(Component) as Composition<P> | undefined
  if (cached) return cached
  const created: Composition<P> = {
    render: (props) => <Component {...(props as P)} renderDefault={renderDefault} />,
    outer: new WeakMap(),
  }
  cache.set(Component, created)
  return created
}

/**
 * Composes components that render each other through `renderDefault`, and returns the function
 * that renders the outermost one: the last of `components`, or `defaultComponent` when
 * `components` is empty. Each component's `renderDefault` renders the one before it in
 * `components`, and the first one's renders `defaultComponent`, whose own renders nothing.
 * `undefined` entries are skipped, so an optional custom component goes straight in:
 * `composeComponents(DefaultThing, [schemaType.components?.thing])(props)`.
 *
 * This is how every `renderDefault` Studio hands to a custom component is made. A
 * `renderDefault` must return an element and never call the next component as a function: a
 * custom component compiled by the React Compiler caches the `renderDefault(props)` call and
 * skips it on renders where `props` is unchanged, so hooks run inline would belong to the custom
 * component, be dropped on those renders and mount again on the next, without their effects
 * cleaning up. The functions are cached per composition, so a custom component gets the same
 * `renderDefault` on every render.
 *
 * @internal
 */
export function composeComponents<P extends {}>(
  defaultComponent: ComponentType<P>,
  components: readonly (ComponentType<P> | undefined)[],
): RenderComposition<P> {
  let current = composition(compositions, defaultComponent, emptyRender)
  for (const component of components) {
    if (component) current = composition(current.outer, component, current.render)
  }
  return current.render
}

/**
 * The `renderDefault` that renders `component`, for props that hand one to code which may call
 * it. Same as `composeComponents(component, [])`.
 *
 * @internal
 */
export function createRenderDefault<P extends {}>(
  component: ComponentType<P>,
): RenderComposition<P> {
  return composeComponents(component, [])
}
