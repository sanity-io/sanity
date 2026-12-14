import {useMatchMedia} from './useMatchMedia'

/**
 * Whether the user prefers a dark colour scheme. `false` when they prefer a light one or have no
 * preference.
 *
 * @param getServerSnapshot - The value to assume where there is no `window`, and while hydrating.
 *
 * @internal
 */
export function usePrefersDark(getServerSnapshot?: () => boolean): boolean {
  return useMatchMedia('(prefers-color-scheme: dark)', getServerSnapshot)
}
