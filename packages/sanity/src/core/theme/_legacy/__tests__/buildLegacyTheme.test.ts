/* oxlint-disable no-deprecated -- testing the deprecated legacy theme builder */
import {describe, expect, it} from 'vitest'

import {buildLegacyTheme} from '../theme'

describe('buildLegacyTheme', () => {
  it('builds a light legacy theme from the defaults', () => {
    const theme = buildLegacyTheme({})
    expect(theme.__legacy).toBe(true)
    expect(theme.__dark).toBe(false)
    expect(theme.color?.light.default.base.bg).toBe('#fff')
    expect(theme.fonts).toBeDefined()
  })

  it('marks the theme dark when the component colors are dark', () => {
    const theme = buildLegacyTheme({
      '--black': '#fff',
      '--white': '#000',
      '--component-bg': '#000',
      '--component-text-color': '#fff',
    })
    expect(theme.__dark).toBe(true)
  })

  it('uses the given fonts', () => {
    const theme = buildLegacyTheme({'--font-family-base': 'Test Sans'})
    expect(theme.fonts?.text.family).toBe('Test Sans')
  })

  it('still accepts the screen break keys, which have no effect', () => {
    expect(buildLegacyTheme({'--screen-medium-break': '600px'})).toEqual(buildLegacyTheme({}))
  })
})
