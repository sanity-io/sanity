import {media, primitives} from '@repo/eval-sanity-theme/stylex/tokens.stylex.ts'
import * as stylex from '@stylexjs/stylex'

import {type StyleXArg} from './types'

/**
 * A v4 style prop: one value, or one value per breakpoint (`padding={[2, 3, 4]}`). Index 0 is the
 * default, and index N applies from `media[N - 1]` up, like v4.
 */
export type Responsive<T> = T | readonly T[]

/** The v4 `Radius` prop: a step of the radius scale, or `'full'`. */
export type Radius = number | 'full'

const SPACE = [
  primitives['--sanity-space-0'],
  primitives['--sanity-space-1'],
  primitives['--sanity-space-2'],
  primitives['--sanity-space-3'],
  primitives['--sanity-space-4'],
  primitives['--sanity-space-5'],
  primitives['--sanity-space-6'],
  primitives['--sanity-space-7'],
  primitives['--sanity-space-8'],
  primitives['--sanity-space-9'],
] as const

const RADII = [
  primitives['--sanity-radius-0'],
  primitives['--sanity-radius-1'],
  primitives['--sanity-radius-2'],
  primitives['--sanity-radius-3'],
  primitives['--sanity-radius-4'],
  primitives['--sanity-radius-5'],
  primitives['--sanity-radius-6'],
] as const

const FONT_SIZES = [
  primitives['--sanity-font-text-0-font-size'],
  primitives['--sanity-font-text-1-font-size'],
  primitives['--sanity-font-text-2-font-size'],
  primitives['--sanity-font-text-3-font-size'],
  primitives['--sanity-font-text-4-font-size'],
] as const

const LINE_HEIGHTS = [
  primitives['--sanity-font-text-0-line-height'],
  primitives['--sanity-font-text-1-line-height'],
  primitives['--sanity-font-text-2-line-height'],
  primitives['--sanity-font-text-3-line-height'],
  primitives['--sanity-font-text-4-line-height'],
] as const

const LETTER_SPACINGS = [
  primitives['--sanity-font-text-0-letter-spacing'],
  primitives['--sanity-font-text-1-letter-spacing'],
  primitives['--sanity-font-text-2-letter-spacing'],
  primitives['--sanity-font-text-3-letter-spacing'],
  primitives['--sanity-font-text-4-letter-spacing'],
] as const

const ICON_SIZES = [
  primitives['--sanity-font-text-0-icon-size'],
  primitives['--sanity-font-text-1-icon-size'],
  primitives['--sanity-font-text-2-icon-size'],
  primitives['--sanity-font-text-3-icon-size'],
  primitives['--sanity-font-text-4-icon-size'],
] as const

function clamp<T>(list: readonly T[], index: number): T {
  return list[Math.min(Math.max(Math.round(index), 0), list.length - 1)]!
}

export function spaceVar(step: number): string {
  return clamp(SPACE, step)
}

export function radiusVar(step: Radius): string {
  return step === 'full' ? '9999px' : clamp(RADII, step)
}

export function iconSizeVar(step: number): string {
  return clamp(ICON_SIZES, step)
}

const padding = stylex.create({
  base: (value: string) => ({padding: value}),
  at0: (value: string) => ({padding: {default: null, [media.media0]: value}}),
  at1: (value: string) => ({padding: {default: null, [media.media1]: value}}),
  at2: (value: string) => ({padding: {default: null, [media.media2]: value}}),
  at3: (value: string) => ({padding: {default: null, [media.media3]: value}}),
  at4: (value: string) => ({padding: {default: null, [media.media4]: value}}),
  at5: (value: string) => ({padding: {default: null, [media.media5]: value}}),
})

const gap = stylex.create({
  base: (value: string) => ({gap: value}),
  at0: (value: string) => ({gap: {default: null, [media.media0]: value}}),
  at1: (value: string) => ({gap: {default: null, [media.media1]: value}}),
  at2: (value: string) => ({gap: {default: null, [media.media2]: value}}),
  at3: (value: string) => ({gap: {default: null, [media.media3]: value}}),
  at4: (value: string) => ({gap: {default: null, [media.media4]: value}}),
  at5: (value: string) => ({gap: {default: null, [media.media5]: value}}),
})

const radius = stylex.create({
  base: (value: string) => ({borderRadius: value}),
  at0: (value: string) => ({borderRadius: {default: null, [media.media0]: value}}),
  at1: (value: string) => ({borderRadius: {default: null, [media.media1]: value}}),
  at2: (value: string) => ({borderRadius: {default: null, [media.media2]: value}}),
  at3: (value: string) => ({borderRadius: {default: null, [media.media3]: value}}),
  at4: (value: string) => ({borderRadius: {default: null, [media.media4]: value}}),
  at5: (value: string) => ({borderRadius: {default: null, [media.media5]: value}}),
})

const fontSize = stylex.create({
  base: (size: string, lineHeight: string, letterSpacing: string) => ({
    fontSize: size,
    lineHeight,
    letterSpacing,
  }),
  at0: (size: string, lineHeight: string, letterSpacing: string) => ({
    fontSize: {default: null, [media.media0]: size},
    lineHeight: {default: null, [media.media0]: lineHeight},
    letterSpacing: {default: null, [media.media0]: letterSpacing},
  }),
  at1: (size: string, lineHeight: string, letterSpacing: string) => ({
    fontSize: {default: null, [media.media1]: size},
    lineHeight: {default: null, [media.media1]: lineHeight},
    letterSpacing: {default: null, [media.media1]: letterSpacing},
  }),
  at2: (size: string, lineHeight: string, letterSpacing: string) => ({
    fontSize: {default: null, [media.media2]: size},
    lineHeight: {default: null, [media.media2]: lineHeight},
    letterSpacing: {default: null, [media.media2]: letterSpacing},
  }),
  at3: (size: string, lineHeight: string, letterSpacing: string) => ({
    fontSize: {default: null, [media.media3]: size},
    lineHeight: {default: null, [media.media3]: lineHeight},
    letterSpacing: {default: null, [media.media3]: letterSpacing},
  }),
  at4: (size: string, lineHeight: string, letterSpacing: string) => ({
    fontSize: {default: null, [media.media4]: size},
    lineHeight: {default: null, [media.media4]: lineHeight},
    letterSpacing: {default: null, [media.media4]: letterSpacing},
  }),
  at5: (size: string, lineHeight: string, letterSpacing: string) => ({
    fontSize: {default: null, [media.media5]: size},
    lineHeight: {default: null, [media.media5]: lineHeight},
    letterSpacing: {default: null, [media.media5]: letterSpacing},
  }),
})

function toArray<T>(value: Responsive<T> | undefined): readonly T[] {
  if (value === undefined) return []
  return Array.isArray(value) ? (value as readonly T[]) : [value as T]
}

/** The `padding` style(s) of a v4 `padding` prop. */
export function paddingStyles(value: Responsive<number> | undefined): StyleXArg[] {
  const list = toArray(value)
  const at = [padding.at0, padding.at1, padding.at2, padding.at3, padding.at4, padding.at5]
  return list.map((step, index) =>
    index === 0 ? padding.base(spaceVar(step)) : at[index - 1]!(spaceVar(step)),
  )
}

/** The `gap` style(s) of a v4 `gap` prop. */
export function gapStyles(value: Responsive<number> | undefined): StyleXArg[] {
  const list = toArray(value)
  const at = [gap.at0, gap.at1, gap.at2, gap.at3, gap.at4, gap.at5]
  return list.map((step, index) =>
    index === 0 ? gap.base(spaceVar(step)) : at[index - 1]!(spaceVar(step)),
  )
}

/** The `border-radius` style(s) of a v4 `radius` prop. */
export function radiusStyles(value: Responsive<Radius> | undefined): StyleXArg[] {
  const list = toArray(value)
  const at = [radius.at0, radius.at1, radius.at2, radius.at3, radius.at4, radius.at5]
  return list.map((step, index) =>
    index === 0 ? radius.base(radiusVar(step)) : at[index - 1]!(radiusVar(step)),
  )
}

/** The font size, line height and letter spacing style(s) of a v4 `fontSize` prop. */
export function fontSizeStyles(value: Responsive<number> | undefined): StyleXArg[] {
  const list = toArray(value)
  const at = [fontSize.at0, fontSize.at1, fontSize.at2, fontSize.at3, fontSize.at4, fontSize.at5]
  return list.map((step, index) => {
    const args = [
      clamp(FONT_SIZES, step),
      clamp(LINE_HEIGHTS, step),
      clamp(LETTER_SPACINGS, step),
    ] as const
    return index === 0 ? fontSize.base(...args) : at[index - 1]!(...args)
  })
}
