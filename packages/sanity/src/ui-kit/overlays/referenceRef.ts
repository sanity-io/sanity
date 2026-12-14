import {cloneElement, type ReactElement, type Ref, type RefCallback} from 'react'

import {mergeRefs} from '../utils/mergeRefs'

/**
 * What a popup that anchors to its child hands to that child as its `ref`. A `Tooltip` has no
 * element of its own to give back (its `ref` is the tooltip popup), so a `Popover` whose child is a
 * `Tooltip` would be anchored to the tooltip popup, which is hidden and has no position. A
 * `Tooltip` that finds this on its `ref` reports the element of its own child instead, as the
 * element the popover is anchored to, as `@sanity/ui` does.
 */
type ReferenceSlot = {
  /** The ref the child had before the popup cloned it: what it still gets */
  own: Ref<HTMLDivElement> | undefined
  /** Reports the element the popup anchors to */
  set: (element: HTMLElement | null) => void
}

const slots = new WeakMap<object, ReferenceSlot>()

/**
 * The ref callback for the single child of a popup: it sets `own` and `set` with the child's
 * element, as long as the child is a plain element or component that forwards the ref to one.
 * @internal
 */
export function createReferenceRef(
  own: Ref<HTMLElement> | undefined,
  set: (element: HTMLElement | null) => void,
): RefCallback<HTMLElement> {
  const ref = mergeRefs(own, set)
  slots.set(ref, {own: own as Ref<HTMLDivElement> | undefined, set})
  return ref
}

/**
 * The slot of the `ref` of `props`, if it came from `createReferenceRef`. Takes the props rather
 * than the ref: a ref is not something to hand to a function while rendering.
 * @internal
 */
export function getReferenceSlot(props: {ref?: unknown}): ReferenceSlot | undefined {
  const ref = props.ref
  return typeof ref === 'function' ? slots.get(ref) : undefined
}

/**
 * Renders `child` in the place of a `Tooltip` that has not loaded yet: the child takes the
 * reference ref the popup above gave the tooltip, so the popup is anchored to the child.
 * @internal
 */
export function attachReferenceRef(child: ReactElement, props: {ref?: unknown}): ReactElement {
  const slot = getReferenceSlot(props)
  if (!slot) return child
  const own = (child as ReactElement<{ref?: Ref<HTMLElement>}>).props.ref
  return cloneElement(child as ReactElement<{ref?: Ref<HTMLElement>}>, {
    ref: mergeRefs(own, slot.set),
  })
}
