/* oxlint-disable no-deprecated -- testing the deprecated default theme */
import {describe, expect, it} from 'vitest'

import {defaultTheme, getDefaultTheme} from '../index'

describe('defaultTheme', () => {
  it('overrides nothing of the shared theme', () => {
    expect(defaultTheme.__legacy).toBeUndefined()
    expect(defaultTheme.__cssVariables).toBeUndefined()
  })
})

describe('getDefaultTheme', () => {
  it('returns the default theme every time', () => {
    expect(getDefaultTheme()).toBe(defaultTheme)
    expect(getDefaultTheme()).toBe(getDefaultTheme())
  })
})
