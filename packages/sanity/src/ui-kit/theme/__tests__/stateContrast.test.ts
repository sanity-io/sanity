import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'

import resolved from '@repo/eval-sanity-theme/resolved.json'
import {describe, expect, test} from 'vitest'

type Scheme = 'light' | 'dark'
type Style = Record<string, unknown>
type Rgba = {r: number; g: number; b: number; a: number}

const SCHEMES: Scheme[] = ['light', 'dark']
const TONES = [
  'default',
  'transparent',
  'neutral',
  'primary',
  'suggest',
  'positive',
  'caution',
  'critical',
] as const
const TEXT_ROLES = [
  '--card-fg-color',
  '--card-muted-fg-color',
  '--card-link-color',
  '--card-link-fg-color',
  '--card-accent-fg-color',
] as const
const MIN_CONTRAST = 4.5

/**
 * The theme has no colour that reads on its `suggest` selected background in the light scheme:
 * the best of its colours has less than 4.5:1 there. The state has to use that one.
 */
const NO_READABLE_COLOR = new Set(['light:suggest:selected'])

const theme: Record<Scheme, Record<string, string>> = resolved

/** The object a generated `export const NAME = {...} as const` holds, with `css()` unwrapped */
function readExport(file: string, name: string): Record<string, unknown> {
  const source = readFileSync(new URL(file, import.meta.url), 'utf8')
  const match = new RegExp(`export const ${name} = (\\{[\\s\\S]*?\\n\\}) as const`).exec(source)
  if (!match) throw new Error(`${name} is not exported by ${file}`)
  return runInNewContext(`(${match[1].replaceAll('css(', '(')})`)
}

const tones = readExport('../tones.css.ts', 'tone') as Record<string, Style>
const interactiveTone = readExport('../tones.css.ts', 'interactiveTone') as Record<string, Style>

/** `buttonColors.css.ts` keeps each style in a constant of type `object`, that `css()` reads */
function readButtonColors(): Record<string, Record<string, Style>> {
  // Not an inline `new URL('…', import.meta.url)`: Vite would turn that into an asset
  const file = '../../controls/button/buttonColors.css.ts'
  const source = readFileSync(new URL(file, import.meta.url), 'utf8')
  const script = source
    .replace(/^import .*$/m, '')
    .replaceAll('export const ', 'const ')
    .replaceAll(': object = ', ' = ')
    .replaceAll(' as const', '')
    .replaceAll('css(', '(')
  return runInNewContext(`${script}\nbuttonColors`)
}

const buttonColors = readButtonColors()

function parse(value: string): Rgba {
  const match = /^#([0-9a-f]{6})([0-9a-f]{2})?$/i.exec(value)
  if (!match) throw new Error(`not a hex colour: ${value}`)
  const [r, g, b] = [0, 2, 4].map((i) => Number.parseInt(match[1].slice(i, i + 2), 16))
  return {r, g, b, a: match[2] ? Number.parseInt(match[2], 16) / 255 : 1}
}

function over(color: Rgba, base: Rgba): Rgba {
  return {
    r: color.r * color.a + base.r * (1 - color.a),
    g: color.g * color.a + base.g * (1 - color.a),
    b: color.b * color.a + base.b * (1 - color.a),
    a: 1,
  }
}

function luminance({r, g, b}: Rgba): number {
  const channel = (value: number) => {
    const c = value / 255
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  }
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b)
}

function contrast(text: Rgba, background: Rgba): number {
  const [high, low] = [luminance(over(text, background)), luminance(background)].sort(
    (a, b) => b - a,
  )
  return (high + 0.05) / (low + 0.05)
}

/** The colour of a value of a `--card-*` variable: a token, `light-dark()` or another variable */
function resolveColor(value: unknown, scheme: Scheme, declarations: Style): Rgba {
  if (typeof value !== 'string') throw new Error(`not a colour: ${String(value)}`)
  const lightDark = /^light-dark\((.+), (.+)\)$/.exec(value)
  if (lightDark) return resolveColor(lightDark[scheme === 'light' ? 1 : 2], scheme, declarations)
  const variable = /^var\((--[a-z-]+)\)$/.exec(value)
  if (variable) return resolveColor(declarations[variable[1]], scheme, declarations)
  const token = /^\{colors\.(.+)\}$/.exec(value)
  if (!token) throw new Error(`not a token: ${value}`)
  const path = token[1].startsWith('palette.') ? token[1] : `color.${token[1]}`
  const color = theme[scheme][path]
  if (color === undefined) throw new Error(`missing theme token ${path}`)
  return parse(color)
}

/** The most contrast any colour of the theme has on `background` */
function bestPossible(scheme: Scheme, background: Rgba): number {
  return Math.max(
    ...Object.entries(theme[scheme])
      .filter(([path]) => path.startsWith('color.') || path.startsWith('palette.'))
      .map(([, value]) => contrast(parse(value), background)),
  )
}

function declarationsOf(style: Style | undefined): Style {
  return Object.fromEntries(
    Object.entries(style ?? {}).filter(([, value]) => typeof value === 'string'),
  )
}

/** The block of a state in the style of a tone: a key, or one inside the hover media query */
function findState(style: Style, matches: (selector: string) => boolean): Style {
  for (const [selector, value] of Object.entries(style)) {
    if (typeof value !== 'object' || value === null) continue
    if (selector.startsWith('@')) {
      const nested = findState(value as Style, matches)
      if (Object.keys(nested).length > 0) return nested
    } else if (matches(selector)) {
      return declarationsOf(value as Style)
    }
  }
  return {}
}

const CARD_STATES = {
  pressed: (selector: string) => selector.includes('[data-pressed]'),
  selected: (selector: string) => selector.includes('[data-selected]'),
  active: (selector: string) => selector.endsWith(':active') && !selector.includes(':not(:active)'),
}

function expectReadable(options: {
  background: Rgba
  declarations: Style
  key: string
  scheme: Scheme
}) {
  const {background, declarations, key, scheme} = options
  const limit = bestPossible(scheme, background)
  for (const role of TEXT_ROLES) {
    const text = resolveColor(declarations[role], scheme, declarations)
    const ratio = contrast(text, background)
    if (NO_READABLE_COLOR.has(key)) {
      // Nothing in the theme reaches 4.5:1 here, so a role uses one of the colours closest to it
      expect(limit, `${key} has a readable colour after all`).toBeLessThan(MIN_CONTRAST)
      expect(ratio, `${role} of ${key}`).toBeGreaterThanOrEqual(limit - 0.1)
    } else {
      expect(ratio, `${role} of ${key}: ${ratio.toFixed(2)}:1`).toBeGreaterThanOrEqual(MIN_CONTRAST)
    }
  }
}

describe('the text colours of a Card state', () => {
  describe.each(SCHEMES)('in the %s scheme', (scheme) => {
    describe.each(TONES)('the %s tone', (tone) => {
      test.each(['pressed', 'selected', 'active'] as const)('is readable when %s', (state) => {
        const base = declarationsOf(tones[tone])
        const stateBlock = findState(interactiveTone[tone], CARD_STATES[state])
        expect(Object.keys(stateBlock)).toContain('--card-bg-color')

        const declarations = {...base, ...stateBlock}
        const surface = over(resolveColor(base['--card-bg-color'], scheme, base), {
          r: 255,
          g: 255,
          b: 255,
          a: 1,
        })
        const background = over(
          resolveColor(stateBlock['--card-bg-color'], scheme, stateBlock),
          surface,
        )

        expectReadable({
          background,
          declarations,
          key: `${scheme}:${tone}:${state === 'active' ? 'pressed' : state}`,
          scheme,
        })
      })
    })
  })
})

describe('the text colours of a Button state', () => {
  const modes = Object.keys(buttonColors)

  describe.each(SCHEMES)('in the %s scheme', (scheme) => {
    describe.each(modes)('the %s mode', (mode) => {
      test.each(Object.keys(buttonColors[mode]))(
        'the %s tone is readable when pressed and selected',
        (tone) => {
          const style = buttonColors[mode][tone]
          const base = {...declarationsOf(style), ...declarationsOf(style[':where(&)'] as Style)}
          const surface = resolveColor('{colors.surface.default.bg}', scheme, {})

          for (const [state, matches] of [
            ['pressed', (selector: string) => /:active\)?$/.test(selector)],
            [
              'selected',
              (selector: string) =>
                selector.includes('[data-selected]') && !selector.includes(':not([data-selected])'),
            ],
          ] as const) {
            const stateBlock = findState(style, matches)
            expect(Object.keys(stateBlock)).toContain('--card-bg-color')
            const declarations = {...base, ...stateBlock}
            const background = over(
              resolveColor(stateBlock['--card-bg-color'], scheme, stateBlock),
              surface,
            )

            // The text of a Button is `fg` and `muted-fg`: a link or an accent text inside follows `fg`
            expectReadable({
              background,
              declarations,
              key: `${scheme}:${mode}.${tone}:${state}`,
              scheme,
            })
          }
        },
      )
    })
  })
})

describe('the text of a primary card', () => {
  // The theme's primary surface is the accent's: the accent is never text, so the code and muted
  // text of the tone come from other surfaces of the theme
  describe.each(SCHEMES)('in the %s scheme', (scheme) => {
    const declarations = declarationsOf(tones.primary)

    test('does not take the accent shades the theme gives that surface', () => {
      expect(declarations['--card-code-fg-color']).not.toBe('{colors.surface.primary.code-fg}')
      expect(declarations['--card-muted-fg-color']).not.toBe('{colors.surface.primary.muted-fg}')
    })

    test('is readable', () => {
      const surface = resolveColor(declarations['--card-bg-color'], scheme, declarations)
      const codeSurface = resolveColor(declarations['--card-code-bg-color'], scheme, declarations)
      for (const [role, background] of [
        ['--card-fg-color', surface],
        ['--card-muted-fg-color', surface],
        ['--card-code-fg-color', codeSurface],
      ] as const) {
        const ratio = contrast(resolveColor(declarations[role], scheme, declarations), background)
        expect(ratio, `${role}: ${ratio.toFixed(2)}:1`).toBeGreaterThanOrEqual(MIN_CONTRAST)
      }
    })
  })
})
