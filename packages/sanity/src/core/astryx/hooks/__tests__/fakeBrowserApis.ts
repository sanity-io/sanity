import {vi} from 'vitest'

/** jsdom has no layout: these stand in for the two browser APIs the hooks observe. */

interface FakeMediaQuery {
  matches: boolean
  media: string
  listeners: Set<() => void>
}

/**
 * Replaces `window.matchMedia` with a version whose queries match as `matches` says, and that can
 * be told to change. `viewportWidth` decides the `min-width` / `max-width` queries of the theme
 * breakpoints; `setViewportWidth` fires the change listeners of every query.
 */
export function installFakeMatchMedia(
  initial: {viewportWidth?: number; prefersDark?: boolean; reducedMotion?: boolean} = {},
) {
  let viewportWidth = initial.viewportWidth ?? 1024
  const preferences = {
    dark: initial.prefersDark ?? false,
    reducedMotion: initial.reducedMotion ?? false,
  }
  const queries = new Map<string, FakeMediaQuery>()

  const evaluate = (media: string): boolean => {
    if (media.includes('prefers-color-scheme: dark')) return preferences.dark
    if (media.includes('prefers-reduced-motion: reduce')) return preferences.reducedMotion
    const min = /min-width: (\d+)px/.exec(media)
    const max = /max-width: (\d+)px/.exec(media)
    return (!min || viewportWidth >= Number(min[1])) && (!max || viewportWidth <= Number(max[1]))
  }

  const refresh = () => {
    for (const query of queries.values()) {
      const matches = evaluate(query.media)
      if (matches !== query.matches) {
        query.matches = matches
        for (const listener of query.listeners) listener()
      }
    }
  }

  vi.stubGlobal(
    'matchMedia',
    vi.fn((media: string) => {
      let query = queries.get(media)
      if (!query) {
        query = {matches: evaluate(media), media, listeners: new Set()}
        queries.set(media, query)
      }
      const shared = query
      return {
        get matches() {
          return shared.matches
        },
        media,
        addEventListener: (_type: string, listener: () => void) => shared.listeners.add(listener),
        removeEventListener: (_type: string, listener: () => void) =>
          shared.listeners.delete(listener),
      }
    }),
  )

  return {
    setViewportWidth(width: number) {
      viewportWidth = width
      refresh()
    },
    setPrefersDark(value: boolean) {
      preferences.dark = value
      refresh()
    },
    setReducedMotion(value: boolean) {
      preferences.reducedMotion = value
      refresh()
    },
    /** How many change listeners are registered on queries, for leak checks. */
    listenerCount: () =>
      [...queries.values()].reduce((sum, query) => sum + query.listeners.size, 0),
  }
}

type ResizeCallback = (entries: ResizeObserverEntry[]) => void

/** Replaces `ResizeObserver` with one that reports only the sizes a test pushes. */
export function installFakeResizeObserver() {
  const observers = new Set<FakeResizeObserver>()

  class FakeResizeObserver {
    elements = new Set<Element>()
    disconnected = false
    callback: ResizeCallback
    constructor(callback: ResizeCallback) {
      this.callback = callback
      observers.add(this)
    }
    observe(element: Element) {
      this.elements.add(element)
    }
    unobserve(element: Element) {
      this.elements.delete(element)
    }
    disconnect() {
      this.disconnected = true
      this.elements.clear()
    }
  }
  vi.stubGlobal('ResizeObserver', FakeResizeObserver)

  return {
    /** Reports a size for an element to every observer watching it. */
    resize(
      element: Element,
      size: {width: number; height: number; borderWidth?: number; borderHeight?: number},
    ) {
      const borderBox = {
        inlineSize: size.borderWidth ?? size.width,
        blockSize: size.borderHeight ?? size.height,
      }
      const contentBox = {inlineSize: size.width, blockSize: size.height}
      const entry: ResizeObserverEntry = {
        target: element,
        contentRect: new DOMRect(0, 0, size.width, size.height),
        borderBoxSize: [borderBox],
        contentBoxSize: [contentBox],
        devicePixelContentBoxSize: [contentBox],
      }
      for (const observer of observers) {
        if (observer.elements.has(element)) observer.callback([entry])
      }
    },
    /** How many observers currently watch something. */
    activeObservers: () => [...observers].filter((observer) => !observer.disconnected).length,
  }
}
