import {renderHook} from '@testing-library/react'
import {afterEach, describe, expect, it, vi} from 'vitest'

import {themeValues} from '../../../../../kit/hooks/theme.values'
import {useDialogPosition} from '../useDialogPosition'

function stubWindowWidth(width: number) {
  vi.stubGlobal('matchMedia', (query: string) => {
    const min = /\(min-width: (\d+)px\)/.exec(query)
    return {
      media: query,
      matches: min ? width >= Number(min[1]) : false,
      addEventListener: () => undefined,
      removeEventListener: () => undefined,
    }
  })
}

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('useDialogPosition', () => {
  it('uses fixed dialogs below the second media breakpoint', () => {
    stubWindowWidth(themeValues.media[0])
    expect(renderHook(() => useDialogPosition()).result.current).toBe('fixed')
  })

  it('keeps dialogs within the pane from the second media breakpoint up', () => {
    stubWindowWidth(themeValues.media[1])
    expect(renderHook(() => useDialogPosition()).result.current).toBe('absolute')
  })
})
