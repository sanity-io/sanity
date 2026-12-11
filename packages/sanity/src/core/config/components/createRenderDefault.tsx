import {type ComponentType, type JSX} from 'react'

/**
 * Wraps a component in a `renderDefault` callback that returns a React element
 * instead of invoking the component inline, so hooks inside `Component` belong
 * to its own fiber rather than the caller's.
 *
 * @internal
 */
export function createRenderDefault<T extends {}>(
  Component: ComponentType<T>,
): (props: T) => JSX.Element {
  return function renderDefault(props: T) {
    return <Component {...props} />
  }
}
