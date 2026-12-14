/** The placements of the overlays Vision's components take: a side, and where along it */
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

type AstryxPlacement = 'above' | 'below' | 'start' | 'end'
type AstryxAlignment = 'start' | 'center' | 'end'

const SIDES = {top: 'above', bottom: 'below', left: 'start', right: 'end'} as const

/**
 * Maps a `top-start` style placement onto Astryx's side and alignment. Astryx sides are logical,
 * so `left` and `right` follow the writing direction.
 */
export function toAstryxPlacement(placement: Placement = 'bottom'): {
  placement: AstryxPlacement
  alignment: AstryxAlignment
} {
  const [side, align] = placement.split('-') as [keyof typeof SIDES, 'start' | 'end' | undefined]
  return {placement: SIDES[side], alignment: align ?? 'center'}
}
