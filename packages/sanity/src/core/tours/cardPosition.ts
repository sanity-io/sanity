/** Width of the tour card, in pixels. */
export const TOUR_CARD_WIDTH = 320

/** Space between the card and the element it points at, and between the card and the screen edge. */
const GAP = 12

/** Room the card needs below the element before it moves above it instead. */
const MIN_ROOM_BELOW = 220

/** @internal */
export interface TourRect {
  top: number
  left: number
  width: number
  height: number
}

/** @internal */
export type TourCardPosition = {left: number} & ({top: number} | {bottom: number})

/**
 * Where the card sits for an element: below it when there is room, otherwise above it, lined up
 * with its left edge and kept inside the screen.
 *
 * @internal
 */
export function getTourCardPosition(
  rect: TourRect,
  viewport: {width: number; height: number},
  cardWidth: number = TOUR_CARD_WIDTH,
): TourCardPosition {
  const maxLeft = Math.max(GAP, viewport.width - cardWidth - GAP)
  const left = Math.min(Math.max(rect.left, GAP), maxLeft)
  const below = rect.top + rect.height + GAP
  if (viewport.height - below >= MIN_ROOM_BELOW || rect.top < MIN_ROOM_BELOW) {
    return {left, top: Math.min(below, Math.max(GAP, viewport.height - MIN_ROOM_BELOW))}
  }
  return {left, bottom: viewport.height - rect.top + GAP}
}
