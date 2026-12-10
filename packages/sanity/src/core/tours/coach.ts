import {findTourAnchor} from './anchors'
import {type TourRect} from './cardPosition'
import {type StudioGuideTarget} from './types'

function isOnScreen(element: HTMLElement): boolean {
  if (element.closest('[hidden]')) return false
  const rect = element.getBoundingClientRect()
  return rect.width > 0 && rect.height > 0
}

/**
 * Finds the element a "Show me" target names, if it is on screen: the first match that has a size
 * and is not hidden.
 *
 * @internal
 */
export function findGuideTarget(
  target: StudioGuideTarget,
  root: ParentNode = document,
): HTMLElement | null {
  if ('anchor' in target) return findTourAnchor(target.anchor, root)
  for (const element of root.querySelectorAll<HTMLElement>(target.selector)) {
    if (isOnScreen(element)) return element
  }
  return null
}

/**
 * The first of `targets` on screen, in order of preference.
 *
 * @internal
 */
export function findFirstGuideTarget(
  targets: StudioGuideTarget[],
  root: ParentNode = document,
): HTMLElement | null {
  for (const target of targets) {
    const element = findGuideTarget(target, root)
    if (element) return element
  }
  return null
}

/**
 * The four rects around a hole that block clicks while an action beat runs, so only the lit
 * control takes them: above, below, left and right of the hole. Rects with no area are left out.
 *
 * @internal
 */
export function getBlockerRects(
  hole: TourRect,
  viewport: {width: number; height: number},
): TourRect[] {
  const top = Math.max(0, hole.top)
  const left = Math.max(0, hole.left)
  const bottom = Math.min(viewport.height, hole.top + hole.height)
  const right = Math.min(viewport.width, hole.left + hole.width)
  const rects: TourRect[] = [
    {top: 0, left: 0, width: viewport.width, height: top},
    {top: bottom, left: 0, width: viewport.width, height: viewport.height - bottom},
    {top, left: 0, width: left, height: bottom - top},
    {top, left: right, width: viewport.width - right, height: bottom - top},
  ]
  return rects.filter((rect) => rect.width > 0 && rect.height > 0)
}

/**
 * Grows a rect by `padding` on every side.
 *
 * @internal
 */
export function padRect(rect: TourRect, padding: number): TourRect {
  return {
    top: rect.top - padding,
    left: rect.left - padding,
    width: rect.width + padding * 2,
    height: rect.height + padding * 2,
  }
}

/** Space between the card and what it points at, and between the card and the screen edge. */
const COACH_GAP = 12

/**
 * Where a "Show me" card sits next to the lit rect, for a card of `card` size: below, above, to
 * the right or to the left, the first side with room. With room nowhere (a lit area that fills the
 * screen), it sits at the bottom centre, over the lit area. Kept inside the screen.
 *
 * @internal
 */
export function getCoachCardPosition(
  lit: TourRect,
  card: {width: number; height: number},
  viewport: {width: number; height: number},
): {top: number; left: number} {
  const clampLeft = (value: number) =>
    Math.min(
      Math.max(value, COACH_GAP),
      Math.max(COACH_GAP, viewport.width - card.width - COACH_GAP),
    )
  const clampTop = (value: number) =>
    Math.min(
      Math.max(value, COACH_GAP),
      Math.max(COACH_GAP, viewport.height - card.height - COACH_GAP),
    )
  const below = lit.top + lit.height + COACH_GAP
  if (below + card.height + COACH_GAP <= viewport.height) {
    return {top: below, left: clampLeft(lit.left)}
  }
  const above = lit.top - COACH_GAP - card.height
  if (above >= COACH_GAP) return {top: above, left: clampLeft(lit.left)}
  const right = lit.left + lit.width + COACH_GAP
  if (right + card.width + COACH_GAP <= viewport.width) {
    return {top: clampTop(lit.top), left: right}
  }
  const left = lit.left - COACH_GAP - card.width
  if (left >= COACH_GAP) return {top: clampTop(lit.top), left}
  return {
    top: viewport.height - card.height - COACH_GAP * 2,
    left: clampLeft((viewport.width - card.width) / 2),
  }
}
