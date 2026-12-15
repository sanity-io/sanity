import {cloneElement, type ReactElement, type Ref, useMemo, useState} from 'react'

import {createReferenceRef} from './referenceRef'

type ChildWithRef = ReactElement<{ref?: Ref<HTMLElement>}>

/**
 * Tracks the DOM element of the single `children` element of a popup, the way `@sanity/ui` v4
 * does for the reference of a popover: the element is cloned with a ref that keeps the child's
 * own ref working. The ref callback only changes when the child's own ref does.
 */
export function useReferenceChild(child: ReactElement | undefined): {
  element: HTMLElement | null
  child: ReactElement | undefined
} {
  const [element, setElement] = useState<HTMLElement | null>(null)
  const childRef = (child as ChildWithRef | undefined)?.props.ref
  const ref = useMemo(() => createReferenceRef(childRef, setElement), [childRef])

  if (!child) return {element, child}
  return {element, child: cloneElement(child as ChildWithRef, {ref})}
}
