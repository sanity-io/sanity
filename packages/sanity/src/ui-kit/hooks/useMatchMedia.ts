import {useDebugValue, useSyncExternalStore} from 'react'

/**
 * Subscribes to a `window.matchMedia` query.
 *
 * @param getServerSnapshot - Only called while rendering on the server or hydrating. Required when
 * the hook can run during SSR.
 * @public
 */
export function useMatchMedia(
  mediaQueryString: `(${string})`,
  getServerSnapshot?: () => boolean,
): boolean {
  useDebugValue(mediaQueryString)

  return useSyncExternalStore(
    (onStoreChange) => {
      const media = window.matchMedia(mediaQueryString)
      media.addEventListener('change', onStoreChange)
      return () => media.removeEventListener('change', onStoreChange)
    },
    () => window.matchMedia(mediaQueryString).matches,
    getServerSnapshot,
  )
}
