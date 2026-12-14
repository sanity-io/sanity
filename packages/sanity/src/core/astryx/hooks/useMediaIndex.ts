import {useSyncExternalStore} from 'react'

/**
 * The viewport widths, in px, at which the theme's breakpoints start. They are `media.0` to
 * `media.5` of `@repo/eval-sanity-theme`, and the `media0` to `media5` queries of
 * `tokens.stylex.ts`.
 *
 * @internal
 */
export const MEDIA_BREAKPOINTS: readonly number[] = [360, 600, 900, 1200, 1800, 2400]

function getMediaQuery(index: number): string {
  if (index === 0) return `screen and (max-width: ${MEDIA_BREAKPOINTS[0] - 1}px)`
  if (index === MEDIA_BREAKPOINTS.length) {
    return `screen and (min-width: ${MEDIA_BREAKPOINTS[index - 1]}px)`
  }
  return `screen and (min-width: ${MEDIA_BREAKPOINTS[index - 1]}px) and (max-width: ${MEDIA_BREAKPOINTS[index] - 1}px)`
}

function createMediaStore() {
  let sizes: {index: number; query: MediaQueryList}[] | undefined
  const getSizes = () => {
    if (!sizes) {
      sizes = []
      for (let index = MEDIA_BREAKPOINTS.length; index > -1; --index) {
        sizes.push({index, query: window.matchMedia(getMediaQuery(index))})
      }
    }
    return sizes
  }

  return {
    getSnapshot(): number {
      for (const {index, query} of getSizes()) {
        if (query.matches) return index
      }
      return 0
    },
    subscribe(onStoreChange: () => void): () => void {
      const disposers = getSizes().map(({query}) => {
        const handleChange = () => {
          if (query.matches) onStoreChange()
        }
        query.addEventListener('change', handleChange)
        return () => query.removeEventListener('change', handleChange)
      })
      return () => {
        for (const dispose of disposers) dispose()
      }
    },
  }
}

const stores = new WeakMap<object, ReturnType<typeof createMediaStore>>()

/** One store per `window.matchMedia`, so the media queries are created once and shared. */
function getMediaStore() {
  let store = stores.get(window.matchMedia)
  if (!store) {
    store = createMediaStore()
    stores.set(window.matchMedia, store)
  }
  return store
}

function getServerSnapshot(): number {
  return 0
}

const serverStore = {subscribe: () => () => {}, getSnapshot: getServerSnapshot}

/**
 * The index of the theme breakpoint the viewport is in: 0 below the first breakpoint, 1 from the
 * first, up to 6 from the last. The same index `LayerProvider` and responsive `StudioCard` props
 * use.
 *
 * @internal
 */
export function useMediaIndex(): number {
  const store = typeof window === 'undefined' ? serverStore : getMediaStore()
  return useSyncExternalStore(store.subscribe, store.getSnapshot, getServerSnapshot)
}
