import {useEffect, useEffectEvent} from 'react'

/**
 * Listens for `keydown` on `window` while the component is mounted. The handler can change on every
 * render without resubscribing.
 *
 * @param onKeyDown - Called for every keydown.
 * @param options - Passed to `addEventListener`, for example `{capture: true}`. Keep it stable.
 *
 * @internal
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
