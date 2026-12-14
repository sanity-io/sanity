import {describe, expect, test} from 'vitest'

import {colorDistance, normalizeColor, parseColor} from '../color'

describe('normalizeColor', () => {
  test.each([
    ['#ff4100', '#ff4100'],
    ['#F40', '#ff4400'],
    ['#ff410080', '#ff410080'],
    ['rgb(255, 65, 0)', '#ff4100'],
    ['rgb(255 65 0)', '#ff4100'],
    ['rgba(255, 65, 0, 0.5)', '#ff410080'],
    ['rgb(255 65 0 / 50%)', '#ff410080'],
    ['rgb(100% 0% 0%)', '#ff0000'],
    ['hsl(0, 100%, 50%)', '#ff0000'],
    ['hsl(120deg 100% 25%)', '#008000'],
    ['color(srgb 1 0.2549 0)', '#ff4100'],
    ['color(srgb-linear 1 1 1)', '#ffffff'],
    ['color(display-p3 1 1 1)', '#ffffff'],
    ['oklch(1 0 0)', '#ffffff'],
    ['oklch(0% 0 0)', '#000000'],
    ['oklab(1 0 0)', '#ffffff'],
    ['white', '#ffffff'],
    ['transparent', '#00000000'],
  ])('%s → %s', (input, expected) => {
    expect(normalizeColor(input)).toBe(expected)
  })

  test('oklch and hex of the same colour land within one 8-bit step', () => {
    // CSS Color 4's OKLCH value for sRGB red
    const oklch = parseColor('oklch(62.8% 0.25768 29.2339)')
    const hex = parseColor('#ff0000')
    expect(oklch).not.toBeNull()
    expect(colorDistance(oklch!, hex!)).toBeLessThanOrEqual(1)
  })

  test('alpha in oklch', () => {
    expect(normalizeColor('oklch(1 0 0 / 0.5)')).toBe('#ffffff80')
  })

  test('`none` channels read as zero', () => {
    expect(normalizeColor('oklch(1 none none)')).toBe('#ffffff')
  })

  test.each(['currentcolor', 'inherit', 'var(--x)', '', 'light-dark(#fff, #000)', '#12'])(
    '%s is not a concrete colour',
    (input) => {
      expect(parseColor(input)).toBeNull()
    },
  )
})

describe('colorDistance', () => {
  test('identical colours in different notations are 0 apart', () => {
    expect(colorDistance(parseColor('#336699')!, parseColor('rgb(51, 102, 153)')!)).toBe(0)
  })

  test('alpha differences count on the same 0–255 scale', () => {
    expect(colorDistance(parseColor('#000000')!, parseColor('rgba(0,0,0,0.5)')!)).toBe(128)
  })
})
