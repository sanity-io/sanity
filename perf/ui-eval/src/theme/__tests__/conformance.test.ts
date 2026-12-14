import path from 'node:path'

import {describe, expect, test} from 'vitest'

import {checkConformance, conformanceScore, type StyleSample} from '../conformance'
import {indexTokens, loadThemeTokens, validateThemeTokens} from '../tokens'

const fixture = loadThemeTokens(path.join(__dirname, 'fixtures/resolved.json'))

function sample(overrides: Partial<StyleSample>): StyleSample {
  return {
    el: 'button',
    color: 'rgb(11, 11, 11)',
    backgroundColor: 'rgba(0, 0, 0, 0)',
    borderColor: null,
    borderRadius: '0px',
    fontFamily: 'Inter Variable, sans-serif',
    fontSize: '13px',
    padding: ['0px', '0px', '0px', '0px'],
    gap: 'normal',
    ...overrides,
  }
}

describe('theme conformance', () => {
  test('indexes colours, sizes and families per scheme', () => {
    const light = indexTokens(fixture, 'light')
    expect(light.colors.map((color) => color.path)).toContain('color.bg.default')
    expect(light.radius.get(3)).toEqual(['radius.2'])
    expect(light.space.get(12)).toEqual(['space.3'])
    expect(light.fontFamilies.has('inter variable')).toBe(true)
  })

  test('a value written as rgb matches an oklch or hex token', () => {
    const light = indexTokens(fixture, 'light')
    const result = checkConformance(
      [
        sample({
          // color.accent.base is #FF4100, color.bg.default is oklch(1 0 0)
          color: 'rgb(255, 65, 0)',
          backgroundColor: 'rgb(255, 255, 255)',
          borderColor: 'rgb(214, 214, 214)',
          borderRadius: '3px',
          padding: ['12px', '12px', '12px', '12px'],
        }),
      ],
      indexTokens(fixture, 'light'),
    )
    expect(light.colors.length).toBeGreaterThan(0)
    expect(result.color).toMatchObject({checked: 1, matched: 1})
    expect(result.backgroundColor).toMatchObject({checked: 1, matched: 1})
    expect(result.borderColor).toMatchObject({checked: 1, matched: 1})
    expect(result.borderRadius).toMatchObject({checked: 1, matched: 1})
    expect(result.spacing).toMatchObject({checked: 4, matched: 4})
    expect(result.fontFamily).toMatchObject({checked: 1, matched: 1})
    expect(conformanceScore(result)).toBe(1)
  })

  test('off-token values are reported with the nearest token', () => {
    const result = checkConformance(
      [sample({color: 'rgb(250, 60, 0)', borderRadius: '5px', fontFamily: '"Comic Sans MS"'})],
      indexTokens(fixture, 'light'),
    )
    expect(result.color.matched).toBe(0)
    expect(result.color.misses['#fa3c00']).toMatchObject({count: 1, nearest: 'color.accent.base'})
    expect(result.borderRadius.misses['5px']).toMatchObject({nearest: 'radius.3', distance: 1})
    expect(result.fontFamily.misses['comic sans ms']).toMatchObject({count: 1})
  })

  test('the dark scheme is checked against dark values', () => {
    const result = checkConformance(
      [sample({color: 'rgb(255, 255, 255)', backgroundColor: 'rgb(11, 11, 11)'})],
      indexTokens(fixture, 'dark'),
    )
    expect(result.color.matched).toBe(1)
    expect(result.backgroundColor.matched).toBe(1)
  })

  test('transparent colours, zero sizes and pill radii are not checked', () => {
    const result = checkConformance(
      [sample({color: 'transparent', borderRadius: '9999px'})],
      indexTokens(fixture, 'light'),
    )
    expect(result.color.checked).toBe(0)
    expect(result.borderRadius.checked).toBe(0)
    expect(result.spacing.checked).toBe(0)
  })

  test('nothing checked has no score', () => {
    const result = checkConformance([], indexTokens(fixture, 'light'))
    expect(conformanceScore(result)).toBeNull()
  })

  test('icon sizes are not font sizes', () => {
    const tokens = {
      ...fixture,
      light: {...fixture.light, 'font.text.9.font-size': '91px', 'font.text.9.icon-size': '93px'},
    }
    const light = indexTokens(tokens, 'light')
    expect(light.fontSize.get(91)).toEqual(['font.text.9.font-size'])
    expect(light.fontSize.has(93)).toBe(false)
  })

  test('rejects a file that does not follow the contract', () => {
    expect(() => validateThemeTokens({version: 2})).toThrow(/unsupported version/)
    expect(() => validateThemeTokens({version: 1, accent: '#000', light: {}})).toThrow(
      /missing dark/,
    )
  })
})
