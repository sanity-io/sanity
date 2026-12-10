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

/** Space between the guide panel and the screen edges, in pixels. */
export const GUIDE_PANEL_MARGIN = 16

/**
 * The corners the guide panel can dock in, in the order it tries them.
 *
 * @internal
 */
export const GUIDE_PANEL_PLACEMENTS = [
  'bottom-right',
  'bottom-left',
  'top-right',
  'top-left',
] as const

/** @internal */
export type GuidePanelPlacement = (typeof GUIDE_PANEL_PLACEMENTS)[number]

function overlapArea(a: TourRect, b: TourRect): number {
  const width = Math.min(a.left + a.width, b.left + b.width) - Math.max(a.left, b.left)
  const height = Math.min(a.top + a.height, b.top + b.height) - Math.max(a.top, b.top)
  return width > 0 && height > 0 ? width * height : 0
}

/**
 * The rect the guide panel takes up in a corner. The top corners start below `topInset`, the
 * bottom of the navbar, so the panel never covers the navbar.
 *
 * @internal
 */
export function getGuidePanelRect(
  placement: GuidePanelPlacement,
  panel: {width: number; height: number},
  viewport: {width: number; height: number},
  topInset: number = 0,
): TourRect {
  const left = placement.endsWith('left')
    ? GUIDE_PANEL_MARGIN
    : viewport.width - GUIDE_PANEL_MARGIN - panel.width
  const top = placement.startsWith('top')
    ? topInset + GUIDE_PANEL_MARGIN
    : viewport.height - GUIDE_PANEL_MARGIN - panel.height
  return {left, top, width: panel.width, height: panel.height}
}

/**
 * Which corner the guide panel docks in: the first corner, in the order of
 * `GUIDE_PANEL_PLACEMENTS`, where it covers none of `avoid`. `avoid` holds the element of the
 * current step and the menus, popovers and dialogs open on screen. When every corner covers
 * something, the corner that covers the least.
 *
 * @internal
 */
export function getGuidePanelPlacement(
  avoid: TourRect[],
  panel: {width: number; height: number},
  viewport: {width: number; height: number},
  topInset: number = 0,
): GuidePanelPlacement {
  let best: GuidePanelPlacement = GUIDE_PANEL_PLACEMENTS[0]
  let bestArea = Infinity
  for (const placement of GUIDE_PANEL_PLACEMENTS) {
    const rect = getGuidePanelRect(placement, panel, viewport, topInset)
    const area = avoid.reduce((sum, other) => sum + overlapArea(rect, other), 0)
    if (area === 0) return placement
    if (area < bestArea) {
      best = placement
      bestArea = area
    }
  }
  return best
}
