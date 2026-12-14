import {useEffect, useEffectEvent} from 'react'

export type ClickOutsideListener = (event: MouseEvent) => void
export type ClickOutsideElements = (HTMLElement | null | (HTMLElement | null)[])[]

/**
 * Calls `listener` when the mouse goes down outside of every element `elementsArg` returns. Pass
 * `false` or `undefined` to turn it off, for example while a popover is closed. When
 * `boundaryElement` returns an element, only presses inside it count.
 * @internal
 */
export function useClickOutsideEvent(
  listener: ClickOutsideListener | false | undefined,
  elementsArg?: () => ClickOutsideElements,
  boundaryElement?: () => HTMLElement | null,
): void {
  const onPress = useEffectEvent((event: MouseEvent) => {
    if (!listener) return
    const target = event.target
    if (!(target instanceof Node)) return
    const boundary = boundaryElement?.()
    if (boundary && !boundary.contains(target)) return
    const elements = (elementsArg?.() ?? []).flat()
    for (const element of elements) {
      if (element && element.contains(target)) return
    }
    listener(event)
  })
  const enabled = Boolean(listener)

  useEffect(() => {
    if (!enabled) return undefined
    const handle = (event: MouseEvent) => onPress(event)
    document.addEventListener('mousedown', handle)
    return () => document.removeEventListener('mousedown', handle)
  }, [enabled])
}

/** The same as `useClickOutsideEvent`, under the name `@sanity/ui` v3 gave it. */
export const useClickOutside = useClickOutsideEvent
