/* oxlint-disable no-deprecated -- testing the deprecated legacy theme builder */
import {describe, expect, it} from 'vitest'

import {buildLegacyTheme} from '../theme'

describe('buildLegacyTheme', () => {
  it('builds a light legacy theme from the defaults, which override nothing', () => {
    const theme = buildLegacyTheme({})
    expect(theme.__legacy).toBe(true)
    expect(theme.__dark).toBe(false)
    expect(theme.__cssVariables).toEqual({})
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

  it('maps the component colors to the shared theme', () => {
    const theme = buildLegacyTheme({
      '--component-bg': '#ff0000',
      '--component-text-color': '#00ff00',
    })
    expect(theme.__cssVariables).toMatchObject({
      '--sanity-color-surface-default-bg': '#ff0000',
      '--sui-background-low': '#ff0000',
      '--sanity-color-surface-default-fg': '#00ff00',
      '--sui-foreground-high': '#00ff00',
    })
  })

  it('derives the focus ring and the primary button from the brand color', () => {
    const theme = buildLegacyTheme({'--brand-primary': '#0000ff'})
    expect(theme.__cssVariables).toMatchObject({
      '--sanity-color-focus-ring': '#0000ff',
      '--sui-focus-outline': '1px solid #0000ff',
      '--sanity-color-solid-primary-enabled-bg': '#0000ff',
    })
  })

  it('lets the primary button color win over the brand color', () => {
    const theme = buildLegacyTheme({
      '--brand-primary': '#0000ff',
      '--default-button-primary-color': '#123456',
    })
    expect(theme.__cssVariables?.['--sanity-color-solid-primary-enabled-bg']).toBe('#123456')
  })

  it('uses the given fonts', () => {
    const theme = buildLegacyTheme({'--font-family-base': 'Test Sans'})
    expect(theme.__cssVariables?.['--sui-sans']).toBe('Test Sans')
  })

  it('still accepts the screen break keys, which have no effect', () => {
    expect(buildLegacyTheme({'--screen-medium-break': '600px'})).toEqual(buildLegacyTheme({}))
  })
})
