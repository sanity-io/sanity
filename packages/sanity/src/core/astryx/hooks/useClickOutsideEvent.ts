import {useEffect, useEffectEvent} from 'react'

/** @internal */
export type ClickOutsideEventListener = (event: MouseEvent) => void

/** The elements a click does not count as outside of. Nested arrays and `null` are allowed. */
export type ClickOutsideEventElements = (HTMLElement | null | (HTMLElement | null)[])[]

function getNoElements(): ClickOutsideEventElements {
  return []
}

/**
 * Calls `listener` on a `mousedown` outside the given elements. Pass `false` or `undefined` to
 * turn it off.
 *
 * @param listener - Called with the `mousedown` event, or `false` / `undefined` while inactive.
 * @param elementsGetter - Returns the elements that count as inside. Read when the event fires.
 * @param boundaryGetter - Returns an element: mousedowns outside it are ignored altogether.
 *
 * @internal
 */
export function useClickOutsideEvent(
  listener: ClickOutsideEventListener | false | undefined,
  elementsGetter: () => ClickOutsideEventElements = getNoElements,
  boundaryGetter?: () => HTMLElement | null,
): void {
  const onEvent = useEffectEvent((event: MouseEvent) => {
    if (!listener) return
    const target = event.target
    if (!(target instanceof Node)) return

    const boundary = boundaryGetter?.()
    if (boundary && !boundary.contains(target)) return

    for (const element of elementsGetter().flat()) {
      if (element && (target === element || element.contains(target))) return
    }

    listener(event)
  })

  const hasListener = Boolean(listener)

  useEffect(() => {
    if (!hasListener) return undefined
    const handleEvent = (event: MouseEvent) => onEvent(event)
    document.addEventListener('mousedown', handleEvent)
    return () => document.removeEventListener('mousedown', handleEvent)
  }, [hasListener])
}
