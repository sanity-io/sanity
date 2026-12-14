import resolved from '@repo/eval-sanity-theme/resolved.json'
import {act, renderHook} from '@testing-library/react'
import {afterEach, describe, expect, test, vi} from 'vitest'

import {MEDIA_BREAKPOINTS, useMediaIndex} from '../useMediaIndex'
import {usePrefersDark} from '../usePrefersDark'
import {usePrefersReducedMotion} from '../usePrefersReducedMotion'
import {installFakeMatchMedia} from './fakeBrowserApis'

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('MEDIA_BREAKPOINTS', () => {
  test('match the breakpoints of the shared Sanity theme', () => {
    const themeBreakpoints = [0, 1, 2, 3, 4, 5].map((index) =>
      Number.parseInt(resolved.light[`media.${index}` as keyof typeof resolved.light], 10),
    )
    expect(MEDIA_BREAKPOINTS).toEqual(themeBreakpoints)
  })
})

describe('useMediaIndex', () => {
  test.each([
    [200, 0],
    [359, 0],
    [360, 1],
    [599, 1],
    [600, 2],
    [1000, 3],
    [1799, 4],
    [1800, 5],
    [2400, 6],
    [4000, 6],
  ])('is the breakpoint index for a viewport %ipx wide: %i', (width, index) => {
    installFakeMatchMedia({viewportWidth: width})
    const {result} = renderHook(() => useMediaIndex())
    expect(result.current).toBe(index)
  })

  test('follows the viewport as it is resized', () => {
    const media = installFakeMatchMedia({viewportWidth: 300})
    const {result} = renderHook(() => useMediaIndex())
    expect(result.current).toBe(0)

    act(() => media.setViewportWidth(1300))
    expect(result.current).toBe(4)

    act(() => media.setViewportWidth(700))
    expect(result.current).toBe(2)
  })

  test('stops listening when unmounted', () => {
    const media = installFakeMatchMedia()
    const {unmount} = renderHook(() => useMediaIndex())
    expect(media.listenerCount()).toBeGreaterThan(0)

    unmount()
    expect(media.listenerCount()).toBe(0)
  })
})

describe('usePrefersDark', () => {
  test('follows the colour scheme preference', () => {
    const media = installFakeMatchMedia({prefersDark: false})
    const {result} = renderHook(() => usePrefersDark())
    expect(result.current).toBe(false)

    act(() => media.setPrefersDark(true))
    expect(result.current).toBe(true)
  })
})

describe('usePrefersReducedMotion', () => {
  test('follows the reduced motion preference', () => {
    const media = installFakeMatchMedia({reducedMotion: true})
    const {result} = renderHook(() => usePrefersReducedMotion())
    expect(result.current).toBe(true)

    act(() => media.setReducedMotion(false))
    expect(result.current).toBe(false)
  })
})
