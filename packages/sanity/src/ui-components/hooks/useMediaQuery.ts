import {useCallback, useSyncExternalStore} from 'react'

/**
 * The `@sanity/ui` v4 studio breakpoints, in px. `useMediaIndex` returns how many of them the
 * viewport is at least as wide as.
 *
 * @internal
 */
export const MEDIA_BREAKPOINTS = [360, 600, 900, 1200, 1800, 2400] as const

/** @internal */
export function useMediaQuery(query: string, serverValue = false): boolean {
  const subscribe = useCallback(
    (onChange: () => void) => {
      const list = window.matchMedia(query)
      list.addEventListener('change', onChange)
      return () => list.removeEventListener('change', onChange)
    },
    [query],
  )
  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(query).matches,
    () => serverValue,
  )
}

function subscribeToResize(onChange: () => void) {
  const lists = MEDIA_BREAKPOINTS.map((px) => window.matchMedia(`(min-width: ${px}px)`))
  for (const list of lists) list.addEventListener('change', onChange)
  return () => {
    for (const list of lists) list.removeEventListener('change', onChange)
  }
}

function getMediaIndex() {
  let index = 0
  for (const px of MEDIA_BREAKPOINTS) {
    if (window.matchMedia(`(min-width: ${px}px)`).matches) index += 1
  }
  return index
}

/**
 * The index of the current viewport width in `MEDIA_BREAKPOINTS`, matching v4's `useMediaIndex`:
 * 0 below 360px, 6 at 2400px and wider.
 *
 * @internal
 */
export function useMediaIndex(): number {
  return useSyncExternalStore(subscribeToResize, getMediaIndex, () => 0)
}

/** @internal */
export function usePrefersDark(): boolean {
  return useMediaQuery('(prefers-color-scheme: dark)')
}

/** @internal */
export function usePrefersReducedMotion(): boolean {
  return useMediaQuery('(prefers-reduced-motion: reduce)')
}
