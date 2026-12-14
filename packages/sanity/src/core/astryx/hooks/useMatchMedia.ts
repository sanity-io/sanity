import {useDebugValue, useSyncExternalStore} from 'react'

function getServerSnapshotDefault(): boolean {
  return false
}

/**
 * Subscribes to a `window.matchMedia` query.
 *
 * @param mediaQueryString - The media query to match.
 * @param getServerSnapshot - The value to assume where there is no `window`, and while hydrating.
 *
 * @internal
 */
export function useMatchMedia(
  mediaQueryString: string,
  getServerSnapshot: () => boolean = getServerSnapshotDefault,
): boolean {
  useDebugValue(mediaQueryString)
  return useSyncExternalStore(
    (onStoreChange) => {
      const query = window.matchMedia(mediaQueryString)
      query.addEventListener('change', onStoreChange)
      return () => query.removeEventListener('change', onStoreChange)
    },
    () => window.matchMedia(mediaQueryString).matches,
    getServerSnapshot,
  )
}
