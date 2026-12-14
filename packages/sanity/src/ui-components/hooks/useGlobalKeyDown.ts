import {useEffect, useEffectEvent} from 'react'

/**
 * Listens to `keydown` on `window` for as long as the component is mounted.
 *
 * @internal
 */
export function useGlobalKeyDown(
  onKeyDown: (event: KeyboardEvent) => void,
  options?: boolean | AddEventListenerOptions,
): void {
  const handleKeyDown = useEffectEvent((event: KeyboardEvent) => onKeyDown(event))
  const capture = typeof options === 'boolean' ? options : options?.capture
  const passive = typeof options === 'object' ? options.passive : undefined

  useEffect(() => {
    const handler = (event: KeyboardEvent) => handleKeyDown(event)
    window.addEventListener('keydown', handler, {capture, passive})
    return () => window.removeEventListener('keydown', handler, {capture})
  }, [capture, passive])
}
