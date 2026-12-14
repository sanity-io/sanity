import {cloneElement, type ReactElement, type Ref} from 'react'

function setRef<T>(ref: Ref<T> | undefined, value: T | null) {
  if (typeof ref === 'function') ref(value)
  else if (ref) (ref as {current: T | null}).current = value
}

/**
 * Clones `element` with a ref that reports its DOM node to every callback in `refs`, besides the
 * ref the element already had. It reads the element's own ref outside the component that renders
 * it, which keeps the React compiler's rules about reading refs during render out of the way.
 */
export function withElementRef<T extends HTMLElement>(
  element: React.JSX.Element,
  extraProps: Record<string, unknown>,
  ...refs: (Ref<T> | undefined)[]
): React.JSX.Element {
  const ownRef = (element.props as {ref?: Ref<T>}).ref
  return cloneElement(element as ReactElement<Record<string, unknown>>, {
    ...extraProps,
    ref: (node: T | null) => {
      for (const ref of refs) setRef(ref, node)
      setRef(ownRef, node)
    },
  })
}
