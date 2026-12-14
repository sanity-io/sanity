/** The placements `@sanity/ui` 4 overlays took, kept so callers keep their `placement` props. */
export type Placement =
  | 'top'
  | 'top-start'
  | 'top-end'
  | 'right'
  | 'right-start'
  | 'right-end'
  | 'bottom'
  | 'bottom-start'
  | 'bottom-end'
  | 'left'
  | 'left-start'
  | 'left-end'

export type AstryxPlacement = 'above' | 'below' | 'start' | 'end'
export type AstryxAlignment = 'start' | 'center' | 'end'

const SIDES = {top: 'above', bottom: 'below', left: 'start', right: 'end'} as const

/**
 * Maps a `top-start` style placement onto Astryx's side and alignment. Astryx sides are logical,
 * so `left` and `right` follow the writing direction, as they did in LTR before.
 */
export function toAstryxPlacement(placement: Placement = 'bottom'): {
  placement: AstryxPlacement
  alignment: AstryxAlignment
} {
  const [side, align] = placement.split('-') as [keyof typeof SIDES, 'start' | 'end' | undefined]
  return {placement: SIDES[side], alignment: align ?? 'center'}
}

/** The delay `@sanity/ui` 4 took: one number for both opening and closing, or one for each. */
export type Delay = number | {open?: number; close?: number}

export function resolveDelay(delay: Delay | undefined): {open: number; close: number} {
  if (typeof delay === 'number') return {open: delay, close: delay}
  return {open: delay?.open ?? 0, close: delay?.close ?? 0}
}
