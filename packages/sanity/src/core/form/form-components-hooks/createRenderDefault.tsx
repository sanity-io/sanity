import {type ComponentType} from 'react'

/**
 * Turns a default component into the `renderDefault` callback a custom component receives.
 *
 * Custom components call `props.renderDefault(props)` as a plain function, and the React
 * Compiler may cache that call and skip it on later renders. So the callback returns an element
 * and never calls the component: the default's hooks, the compiler's memo cache included, then
 * run in the default's own fiber, however often the caller invokes `renderDefault`. A hook run
 * inside the caller instead disappears on the renders the call is skipped, and its effects
 * re-mount without cleaning up.
 *
 * Create the callback once at module scope, below the component's declaration, so it keeps one
 * identity for the lifetime of the studio.
 *
 * @internal
 */
export function createRenderDefault<Props extends {}>(
  DefaultComponent: ComponentType<Props>,
): (props: Props) => React.JSX.Element {
  return function renderDefault(props) {
    return <DefaultComponent {...props} />
  }
}
