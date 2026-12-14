import {useEffect, useEffectEvent} from 'react'

/**
 * Adds a global `keydown` listener to the window.
 *
 * @param onKeyDown - Called with every `keydown` event. It may change between renders.
 * @param options - Options for `addEventListener`, e.g. `{capture: true}`. Keep it referentially
 * stable: the listener is re-added when it changes.
 * @public
 */
export function useGlobalKeyDown(
  onKeyDown: (event: KeyboardEvent) => void,
  options?: AddEventListenerOptions,
): void {
  const handleKeyDown = useEffectEvent((event: KeyboardEvent) => onKeyDown(event))

  useEffect(() => {
    const handler = (event: KeyboardEvent) => handleKeyDown(event)
    window.addEventListener('keydown', handler, options)
    return () => window.removeEventListener('keydown', handler, options)
  }, [options])
}
