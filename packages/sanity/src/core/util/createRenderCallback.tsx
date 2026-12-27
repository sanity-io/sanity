import {type ComponentType} from 'react'

/**
 * Wraps a React component in a hook-free render callback that returns a React
 * element (`<Component {...props} />`) instead of calling `Component(props)`
 * directly.
 *
 * Consumers invoke `renderDefault(props)` as a plain function inside their own
 * render body. Under React Compiler, that call may be memoized and skipped on
 * subsequent renders; if `renderDefault` itself calls hooks (including the
 * compiler's own `useMemoCache` / `_c`), skipping it corrupts the caller's hook
 * order or memo-cache slots. Returning a React element gives `Component` its
 * own fiber so its hooks and compiler memoization stay isolated from the caller.
 */
export function createRenderCallback<P extends object>(
  Component: ComponentType<P>,
): (props: P) => React.JSX.Element {
  return function renderCallback(props: P): React.JSX.Element {
    'use no memo'
    return <Component {...props} />
  }
}
