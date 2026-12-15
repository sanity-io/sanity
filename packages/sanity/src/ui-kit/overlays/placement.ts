/**
 * Placement of a floating element relative to its reference, as in `@sanity/ui` v4.
 *
 * @public
 */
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

/**
 * The placements a `Popover` falls back to when it has no `fallbackPlacements` of its own, in the
 * order `@sanity/ui` v4 tries them: the opposite side, then the sides at the ends of the axis.
 *
 * @internal
 */
export const DEFAULT_FALLBACK_PLACEMENTS: Record<Placement, Placement[]> = {
  'top': ['bottom', 'left', 'right'],
  'top-start': ['bottom-start', 'left-start', 'right-start'],
  'top-end': ['bottom-end', 'left-end', 'right-end'],
  'bottom': ['top', 'left', 'right'],
  'bottom-start': ['top-start', 'left-start', 'right-start'],
  'bottom-end': ['top-end', 'left-end', 'right-end'],
  'left': ['right', 'top', 'bottom'],
  'left-start': ['right-start', 'top-start', 'bottom-start'],
  'left-end': ['right-end', 'top-end', 'bottom-end'],
  'right': ['left', 'top', 'bottom'],
  'right-start': ['left-start', 'top-start', 'bottom-start'],
  'right-end': ['left-end', 'top-end', 'bottom-end'],
}

/**
 * The placements a `Tooltip` falls back to when it has no `fallbackPlacements` of its own, in the
 * order `@sanity/ui` v4 tries them. Unlike a popover's, they start with the other ends of the side
 * the tooltip is on.
 *
 * @internal
 */
export const DEFAULT_TOOLTIP_FALLBACK_PLACEMENTS: Record<Placement, Placement[]> = {
  'top': ['top-end', 'top-start', 'bottom', 'left', 'right'],
  'top-start': ['top', 'top-end', 'bottom-start', 'left-start', 'right-start'],
  'top-end': ['top', 'top-start', 'bottom-end', 'left-end', 'right-end'],
  'bottom': ['bottom-end', 'bottom-start', 'top', 'left', 'right'],
  'bottom-start': ['bottom', 'bottom-end', 'top-start', 'left-start', 'right-start'],
  'bottom-end': ['bottom', 'bottom-start', 'top-end', 'left-end', 'right-end'],
  'left': ['left-end', 'left-start', 'right', 'top', 'bottom'],
  'left-start': ['left', 'left-end', 'right-start', 'top-start', 'bottom-start'],
  'left-end': ['left', 'left-start', 'right-end', 'top-end', 'bottom-end'],
  'right': ['right-end', 'right-start', 'left', 'top', 'bottom'],
  'right-start': ['right', 'right-end', 'left-start', 'top-start', 'bottom-start'],
  'right-end': ['right', 'right-start', 'left-end', 'top-end', 'bottom-end'],
}

/** Base UI's default boundary: the ancestors that clip the popup. */
export const CLIPPING_ANCESTORS = 'clipping-ancestors'

type Side = 'top' | 'right' | 'bottom' | 'left'
type Align = 'start' | 'center' | 'end'

/** @internal */
export function splitPlacement(placement: Placement): {side: Side; align: Align} {
  const [side, align] = placement.split('-') as [Side, Align | undefined]
  return {side, align: align ?? 'center'}
}

/**
 * The placement a positioned popup ended up in, from the `data-side` and `data-align` Base UI
 * reports: the one that was asked for, or the one it flipped to.
 *
 * @internal
 */
export function joinPlacement(side: string, align: string): string {
  return align === 'center' ? side : `${side}-${align}`
}

function isVertical(side: Side): boolean {
  return side === 'top' || side === 'bottom'
}

/**
 * Base UI positions a popup with `side`, `align` and a collision strategy rather than with a list
 * of fallback placements, so the list is reduced to the one thing it can express: whether the
 * popup may fall back to the other axis, and which side of it comes first.
 */
function getFallbackAxisSide(
  placement: Placement,
  fallbackPlacements: Placement[] | undefined,
): 'start' | 'end' | 'none' {
  const {side} = splitPlacement(placement)
  if (!fallbackPlacements) return 'start'
  for (const fallback of fallbackPlacements) {
    const fallbackSide = splitPlacement(fallback).side
    if (isVertical(fallbackSide) !== isVertical(side)) {
      return fallbackSide === 'top' || fallbackSide === 'left' ? 'start' : 'end'
    }
  }
  return 'none'
}

/**
 * The `collisionAvoidance` of a Base UI positioner: flip to the opposite side when the popup does
 * not fit, shift along the alignment axis to keep it on screen.
 *
 * @internal
 */
export function getCollisionAvoidance(options: {
  placement: Placement
  fallbackPlacements?: Placement[]
  /** `false` keeps the popup on its side and aligned, wherever it ends up */
  avoidCollisions: boolean
  /**
   * The placement was already chosen from `fallbackPlacements` (`useFallbackPlacement`): Base UI
   * only shifts it along the alignment axis and never flips it somewhere else.
   */
  resolved?: boolean
}) {
  const {avoidCollisions, fallbackPlacements, placement, resolved = false} = options
  if (!avoidCollisions) {
    return {side: 'none', align: 'none', fallbackAxisSide: 'none'} as const
  }
  if (resolved) {
    return {side: 'none', align: 'shift', fallbackAxisSide: 'none'} as const
  }
  return {
    side: 'flip',
    align: 'shift',
    fallbackAxisSide: getFallbackAxisSide(placement, fallbackPlacements),
  } as const
}
