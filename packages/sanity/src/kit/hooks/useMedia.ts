import {useCallback, useSyncExternalStore} from 'react'

import {themeValues} from './theme.values'

function subscribeToQuery(query: string, onChange: () => void): () => void {
  const list = window.matchMedia(query)
  list.addEventListener('change', onChange)
  return () => list.removeEventListener('change', onChange)
}

/** Whether a media query matches, kept up to date. */
export function useMatchMedia(
  mediaQueryString: `(${string})`,
  getServerSnapshot: () => boolean = () => false,
): boolean {
  const subscribe = useCallback(
    (onChange: () => void) => subscribeToQuery(mediaQueryString, onChange),
    [mediaQueryString],
  )
  const getSnapshot = useCallback(
    () => window.matchMedia(mediaQueryString).matches,
    [mediaQueryString],
  )
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot)
}

/** Whether the system is set to a dark colour scheme. */
export function usePrefersDark(getServerSnapshot?: () => boolean): boolean {
  return useMatchMedia('(prefers-color-scheme: dark)', getServerSnapshot)
}

/** Whether the user asked for less motion. */
export function usePrefersReducedMotion(getServerSnapshot?: () => boolean): boolean {
  return useMatchMedia('(prefers-reduced-motion: reduce)', getServerSnapshot)
}

const MEDIA_QUERIES = themeValues.media.map((width) => `(min-width: ${width}px)`)

function subscribeToMedia(onChange: () => void): () => void {
  const lists = MEDIA_QUERIES.map((query) => window.matchMedia(query))
  for (const list of lists) list.addEventListener('change', onChange)
  return () => {
    for (const list of lists) list.removeEventListener('change', onChange)
  }
}

function getMediaIndex(): number {
  let index = 0
  for (const query of MEDIA_QUERIES) {
    if (window.matchMedia(query).matches) index++
  }
  return index
}

/** The entry of a responsive value for a media index, as v4 resolved it: the last entry holds from there up. */
export function atMedia<T>(value: T | readonly T[], mediaIndex: number): T {
  if (!Array.isArray(value)) return value as T
  return value[Math.min(mediaIndex, value.length - 1)] as T
}

/**
 * The number of theme breakpoints the viewport is at least as wide as (the theme's `media`:
 * 360, 600, 900, 1200, 1800 and 2400px), which is the index of the value a responsive array prop
 * has at that width.
 */
export function useMediaIndex(): number {
  return useSyncExternalStore(subscribeToMedia, getMediaIndex, () => 0)
}
