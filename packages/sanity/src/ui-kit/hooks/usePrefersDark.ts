import {useMatchMedia} from './useMatchMedia'

const getServerSnapshot = () => false

/**
 * Returns `true` if a dark color scheme is preferred, `false` if a light one is preferred or the
 * preference is not known.
 *
 * @param getServerSnapshot - Only called while rendering on the server or hydrating; defaults to
 * assuming `(prefers-color-scheme: light)`.
 * @public
 */
export function usePrefersDark(serverSnapshot: () => boolean = getServerSnapshot): boolean {
  return useMatchMedia('(prefers-color-scheme: dark)', serverSnapshot)
}
