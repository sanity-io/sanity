import {useMatchMedia} from './useMatchMedia'

const getServerSnapshot = () => false

/**
 * Returns `true` if motion should be reduced.
 *
 * @param getServerSnapshot - Only called while rendering on the server or hydrating; defaults to
 * assuming `(prefers-reduced-motion: no-preference)`.
 * @public
 */
export function usePrefersReducedMotion(
  serverSnapshot: () => boolean = getServerSnapshot,
): boolean {
  return useMatchMedia('(prefers-reduced-motion: reduce)', serverSnapshot)
}
