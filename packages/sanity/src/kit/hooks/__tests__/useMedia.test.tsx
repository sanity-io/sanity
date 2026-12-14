import {act, renderHook} from '@testing-library/react'
import {afterEach, beforeEach, describe, expect, test, vi} from 'vitest'

import {useMatchMedia, useMediaIndex, usePrefersDark, usePrefersReducedMotion} from '../..'
import {themeValues} from '../theme.values'

/** A `matchMedia` for a window of `width` px, which tests can resize and recolour. */
function installMatchMedia() {
  const state = {width: 1000, dark: false, reducedMotion: false}
  const listeners = new Set<() => void>()
  const matches = (query: string): boolean => {
    const min = /\(min-width: (\d+)px\)/.exec(query)
    if (min) return state.width >= Number(min[1])
    if (query === '(prefers-color-scheme: dark)') return state.dark
    if (query === '(prefers-reduced-motion: reduce)') return state.reducedMotion
    return false
  }
  vi.stubGlobal('matchMedia', (query: string) => ({
    media: query,
    get matches() {
      return matches(query)
    },
    addEventListener: (_type: string, listener: () => void) => listeners.add(listener),
    removeEventListener: (_type: string, listener: () => void) => listeners.delete(listener),
  }))
  return {
    set(next: Partial<typeof state>) {
      Object.assign(state, next)
      act(() => {
        for (const listener of listeners) listener()
      })
    },
    get listenerCount() {
      return listeners.size
    },
  }
}

let media: ReturnType<typeof installMatchMedia>

beforeEach(() => {
  media = installMatchMedia()
})

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('useMediaIndex', () => {
  test('is the number of theme breakpoints the window is at least as wide as', () => {
    expect(themeValues.media).toEqual([360, 600, 900, 1200, 1800, 2400])
    media.set({width: 200})
    expect(renderHook(() => useMediaIndex()).result.current).toBe(0)
    media.set({width: 360})
    expect(renderHook(() => useMediaIndex()).result.current).toBe(1)
    media.set({width: 1000})
    expect(renderHook(() => useMediaIndex()).result.current).toBe(3)
    media.set({width: 3000})
    expect(renderHook(() => useMediaIndex()).result.current).toBe(6)
  })

  test('follows the window as it is resized, and stops listening on unmount', () => {
    media.set({width: 700})
    const {result, unmount} = renderHook(() => useMediaIndex())
    expect(result.current).toBe(2)
    media.set({width: 1300})
    expect(result.current).toBe(4)
    media.set({width: 300})
    expect(result.current).toBe(0)
    unmount()
    expect(media.listenerCount).toBe(0)
  })
})

describe('useMatchMedia and the preferences', () => {
  test('usePrefersDark follows the system colour scheme', () => {
    const {result} = renderHook(() => usePrefersDark())
    expect(result.current).toBe(false)
    media.set({dark: true})
    expect(result.current).toBe(true)
  })

  test('usePrefersReducedMotion follows the system motion setting', () => {
    media.set({reducedMotion: true})
    expect(renderHook(() => usePrefersReducedMotion()).result.current).toBe(true)
  })

  test('useMatchMedia matches any query', () => {
    media.set({width: 500})
    const {result} = renderHook(() => useMatchMedia('(min-width: 400px)'))
    expect(result.current).toBe(true)
    media.set({width: 300})
    expect(result.current).toBe(false)
  })
})
