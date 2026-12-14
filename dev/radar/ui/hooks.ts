import {useEffect, useEffectEvent} from 'react'

type ElementList = (HTMLElement | null | undefined)[]

/**
 * Calls `listener` on a `mousedown` outside every element `getElements` returns. Pass `false` to
 * turn it off.
 */
export function useClickOutsideEvent(
  listener: ((event: MouseEvent) => void) | false | undefined,
  getElements: () => ElementList,
): void {
  const enabled = Boolean(listener)

  const handleMouseDown = useEffectEvent((event: MouseEvent) => {
    if (!listener) return
    const target = event.target
    if (!(target instanceof Node)) return
    for (const element of getElements()) {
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

/** Listens to `keydown` on `window` for as long as the component is mounted. */
export function useGlobalKeyDown(onKeyDown: (event: KeyboardEvent) => void): void {
  const handleKeyDown = useEffectEvent((event: KeyboardEvent) => onKeyDown(event))

  useEffect(() => {
    const handler = (event: KeyboardEvent) => handleKeyDown(event)
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [])
}
