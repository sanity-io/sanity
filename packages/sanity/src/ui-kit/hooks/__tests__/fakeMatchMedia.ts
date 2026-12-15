import {vi} from 'vitest'

interface FakeMediaQueryList {
  media: string
  readonly matches: boolean
  addEventListener: (
    type: string,
    listener: (event: {matches: boolean; media: string}) => void,
  ) => void
  removeEventListener: (
    type: string,
    listener: (event: {matches: boolean; media: string}) => void,
  ) => void
  evaluate: () => void
  listenerCount: () => number
}

/**
 * jsdom has no `window.matchMedia`. This one evaluates `min-width`, `max-width`,
 * `prefers-color-scheme` and `prefers-reduced-motion` queries against settings the test changes,
 * and notifies the `change` listeners like a browser does.
 */
export function installFakeMatchMedia(initial: {
  width?: number
  dark?: boolean
  reducedMotion?: boolean
}) {
  const settings = {
    width: initial.width ?? 1024,
    dark: initial.dark ?? false,
    reducedMotion: initial.reducedMotion ?? false,
  }
  const lists = new Set<FakeMediaQueryList>()

  function matches(query: string): boolean {
    const min = /min-width: (\d+)px/.exec(query)
    const max = /max-width: (\d+)px/.exec(query)
    if (min || max) {
      return (
        (!min || settings.width >= Number(min[1])) && (!max || settings.width <= Number(max[1]))
      )
    }
    if (query.includes('prefers-color-scheme: dark')) return settings.dark
    if (query.includes('prefers-reduced-motion: reduce')) return settings.reducedMotion
    return false
  }

  const matchMedia = vi.fn((query: string): FakeMediaQueryList => {
    const listeners = new Set<(event: {matches: boolean; media: string}) => void>()
    let current = matches(query)
    const list: FakeMediaQueryList = {
      media: query,
      get matches() {
        return matches(query)
      },
      addEventListener: (_type, listener) => {
        listeners.add(listener)
      },
      removeEventListener: (_type, listener) => {
        listeners.delete(listener)
      },
      listenerCount: () => listeners.size,
      evaluate() {
        const next = matches(query)
        if (next === current) return
        current = next
        for (const listener of listeners) listener({matches: next, media: query})
      },
    }
    lists.add(list)
    return list
  })
  Object.defineProperty(window, 'matchMedia', {
    value: matchMedia,
    configurable: true,
    writable: true,
  })

  return {
    /** The `change` listeners that are attached to the queries, across all of them */
    listenerCount() {
      let count = 0
      for (const list of lists) count += list.listenerCount()
      return count
    },
    set(next: Partial<typeof settings>) {
      Object.assign(settings, next)
      for (const list of lists) list.evaluate()
    },
  }
}
