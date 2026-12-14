import {renderHook} from '@testing-library/react'
import {type ReactNode} from 'react'
import {ColorSchemeSystemValueContext, ColorSchemeValueContext} from 'sanity/_singletons'
import {afterEach, describe, expect, it, vi} from 'vitest'

import {useColorScheme} from './useColorScheme'

function stubPrefersDark(matches: boolean) {
  vi.stubGlobal(
    'matchMedia',
    vi.fn((query: string) => ({
      matches,
      media: query,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    })),
  )
}

function studio(chosen: 'light' | 'dark' | 'system', system: 'light' | 'dark') {
  return function Studio({children}: {children: ReactNode}) {
    return (
      <ColorSchemeValueContext value={chosen}>
        <ColorSchemeSystemValueContext value={system}>{children}</ColorSchemeSystemValueContext>
      </ColorSchemeValueContext>
    )
  }
}

describe('useColorScheme', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('follows the scheme the studio is pinned to, whatever the system prefers', () => {
    stubPrefersDark(false)
    const {result} = renderHook(() => useColorScheme(), {wrapper: studio('dark', 'light')})
    expect(result.current).toBe('dark')
  })

  it('follows the system scheme the studio reports while it follows the system', () => {
    stubPrefersDark(false)
    const {result} = renderHook(() => useColorScheme(), {wrapper: studio('system', 'dark')})
    expect(result.current).toBe('dark')
  })

  it('falls back to the scheme the browser prefers outside a studio', () => {
    stubPrefersDark(true)
    expect(renderHook(() => useColorScheme()).result.current).toBe('dark')
    stubPrefersDark(false)
    expect(renderHook(() => useColorScheme()).result.current).toBe('light')
  })

  it('is light where the browser cannot say', () => {
    expect(renderHook(() => useColorScheme()).result.current).toBe('light')
  })
})
