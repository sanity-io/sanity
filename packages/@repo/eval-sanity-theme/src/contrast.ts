import {composite, contrastRatio} from './color.ts'
import {SCHEMES, type ResolvedTheme, type Scheme} from './tokens.ts'

export const AA_TEXT = 4.5
export const AA_NON_TEXT = 3

export interface ContrastPair {
  fg: string
  bg: string
  /** WCAG 2.2 AA minimum: 4.5 for text (1.4.3), 3 for icons and focus indicators (1.4.11). */
  min: number
}

export interface ContrastResult extends ContrastPair {
  scheme: Scheme
  ratio: number
  pass: boolean
}

const STATES = ['enabled', 'hovered', 'pressed', 'selected'] as const
const FAMILIES = ['solid', 'ghost', 'bleed', 'selectable'] as const

/** The pairs the primary tone, and with it the accent, must pass. Disabled states are exempt. */
export function primaryTonePairs(): ContrastPair[] {
  const pairs: ContrastPair[] = []
  const surface = 'color.surface.primary'
  pairs.push(
    {fg: `${surface}.fg`, bg: `${surface}.bg`, min: AA_TEXT},
    {fg: `${surface}.muted-fg`, bg: `${surface}.bg`, min: AA_TEXT},
    {fg: `${surface}.link`, bg: `${surface}.bg`, min: AA_TEXT},
    {fg: `${surface}.code-fg`, bg: `${surface}.code-bg`, min: AA_TEXT},
    {fg: `${surface}.icon`, bg: `${surface}.bg`, min: AA_NON_TEXT},
    {fg: 'color.surface.default.link', bg: 'color.surface.default.bg', min: AA_TEXT},
    {fg: 'color.surface.transparent.link', bg: 'color.surface.transparent.bg', min: AA_TEXT},
    {fg: 'color.badge.primary.fg', bg: 'color.badge.primary.bg', min: AA_TEXT},
    {fg: 'color.badge.primary.icon', bg: 'color.badge.primary.bg', min: AA_NON_TEXT},
    {fg: 'color.focus-ring', bg: 'color.surface.default.bg', min: AA_NON_TEXT},
    {fg: 'color.focus-ring', bg: 'color.surface.transparent.bg', min: AA_NON_TEXT},
  )
  for (const family of FAMILIES) {
    for (const state of STATES) {
      const prefix = `color.${family}.primary.${state}`
      pairs.push(
        {fg: `${prefix}.fg`, bg: `${prefix}.bg`, min: AA_TEXT},
        {fg: `${prefix}.muted-fg`, bg: `${prefix}.bg`, min: AA_TEXT},
        {fg: `${prefix}.icon`, bg: `${prefix}.bg`, min: AA_NON_TEXT},
      )
    }
  }
  return pairs
}

/**
 * Checks each pair in both schemes. A translucent background is composited over the default surface
 * first, and a translucent foreground over that background.
 */
export function checkContrast(theme: ResolvedTheme, pairs: ContrastPair[]): ContrastResult[] {
  const value = (path: string, scheme: Scheme) => {
    const token = theme.byPath.get(path)
    if (!token) throw new Error(`Unknown token ${path}`)
    return token[scheme]
  }
  return SCHEMES.flatMap((scheme) =>
    pairs.map((pair) => {
      const base = value('color.surface.default.bg', scheme)
      const bg = composite(value(pair.bg, scheme), base)
      const ratio = contrastRatio(value(pair.fg, scheme), bg)
      return {...pair, scheme, ratio, pass: ratio >= pair.min}
    }),
  )
}
