import {useEffect, useEffectEvent} from 'react'

/** Calls `onKeyDown` for every key pressed anywhere in the window, for as long as the component is mounted. */
export function useGlobalKeyDown(
  onKeyDown: (event: KeyboardEvent) => void,
  options?: AddEventListenerOptions,
): void {
  const handle = useEffectEvent((event: KeyboardEvent) => onKeyDown(event))
  const capture = options?.capture
  const passive = options?.passive
  const once = options?.once

  useEffect(() => {
    const listener = (event: KeyboardEvent) => handle(event)
    const listenerOptions = {capture, passive, once}
    window.addEventListener('keydown', listener, listenerOptions)
    return () => window.removeEventListener('keydown', listener, listenerOptions)
  }, [capture, passive, once])
}
