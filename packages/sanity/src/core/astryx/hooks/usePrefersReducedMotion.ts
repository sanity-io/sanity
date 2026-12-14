import {useMatchMedia} from './useMatchMedia'

/**
 * Whether the user asked for less motion.
 *
 * @param getServerSnapshot - The value to assume where there is no `window`, and while hydrating.
 *
 * @internal
 */
export function usePrefersReducedMotion(getServerSnapshot?: () => boolean): boolean {
  return useMatchMedia('(prefers-reduced-motion: reduce)', getServerSnapshot)
}
