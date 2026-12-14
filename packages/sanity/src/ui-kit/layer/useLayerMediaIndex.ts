import {useSyncExternalStore} from 'react'

import {LAYER_MEDIA} from './constants'

const QUERIES = LAYER_MEDIA.map((width) => `(min-width: ${width}px)`)

function subscribe(onStoreChange: () => void): () => void {
  const lists = QUERIES.map((query) => window.matchMedia(query))
  for (const list of lists) list.addEventListener('change', onStoreChange)
  return () => {
    for (const list of lists) list.removeEventListener('change', onStoreChange)
  }
}

/** The number of media breakpoints the viewport has reached: 0 below the first one. */
function getSnapshot(): number {
  let index = 0
  for (const query of QUERIES) {
    if (window.matchMedia(query).matches) index += 1
  }
  return index
}

function getServerSnapshot(): number {
  return 0
}

/**
 * The index into a responsive value: 0 below `media[0]`, `n` from `media[n - 1]` up. The same
 * as `useMediaIndex()` of `@sanity/ui`, kept private to the layer area so that it does not
 * depend on the hooks area.
 *
 * @internal
 */
export function useLayerMediaIndex(): number {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot)
}
