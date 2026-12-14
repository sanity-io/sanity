import {vi} from 'vitest'

type Listener = () => void

/**
 * Makes `window.matchMedia` answer `(min-width: Npx)` queries for a viewport of `width` pixels.
 * Returns a function that resizes the viewport and notifies the listeners.
 */
export function mockViewport(initialWidth: number): (width: number) => void {
  let width = initialWidth
  const listeners = new Set<Listener>()

  window.matchMedia = vi.fn().mockImplementation((query: string) => ({
    get matches() {
      const min = /min-width:\s*(\d+)px/.exec(query)
      return min ? width >= Number(min[1]) : false
    },
    media: query,
    addEventListener: (_type: string, listener: Listener) => listeners.add(listener),
    removeEventListener: (_type: string, listener: Listener) => listeners.delete(listener),
  }))

  return (nextWidth) => {
    width = nextWidth
    for (const listener of listeners) listener()
  }
}
