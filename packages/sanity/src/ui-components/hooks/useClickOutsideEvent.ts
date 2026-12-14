import {useEffect, useEffectEvent} from 'react'

type ElementList = (HTMLElement | null | undefined | (HTMLElement | null | undefined)[])[]

/**
 * Calls `listener` on a `mousedown` outside every element `getElements` returns. Pass `false` or
 * `undefined` as the listener to turn it off.
 *
 * @internal
 */
export function useClickOutsideEvent(
  listener: ((event: MouseEvent) => void) | false | undefined | null,
  getElements?: () => ElementList,
  getBoundaryElement?: () => HTMLElement | null | undefined,
): void {
  const enabled = Boolean(listener)

  const handleMouseDown = useEffectEvent((event: MouseEvent) => {
    if (!listener) return
    const target = event.target
    if (!(target instanceof Node)) return
    const boundary = getBoundaryElement?.()
    if (boundary && !boundary.contains(target)) return
    const elements = (getElements?.() ?? []).flat()
    for (const element of elements) {
      if (element && (element === target || element.contains(target))) return
    }
    listener(event)
  })

  useEffect(() => {
    if (!enabled) return undefined
    const handler = (event: MouseEvent) => handleMouseDown(event)
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [enabled])
}
