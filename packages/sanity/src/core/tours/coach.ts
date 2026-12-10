import {findTourAnchor, TOUR_ANCHOR_ATTRIBUTE} from './anchors'
import {type TourRect} from './cardPosition'
import {type StudioGuideBeat, type StudioGuideTarget} from './types'

function isOnScreen(element: HTMLElement): boolean {
  if (element.closest('[hidden]')) return false
  const rect = element.getBoundingClientRect()
  if (rect.width <= 0 || rect.height <= 0) return false
  // Studio keeps some panes mounted out of view: a copy there is not the one to point at
  const view = element.ownerDocument.defaultView
  if (!view) return true
  const top = rect.top || 0
  const left = rect.left || 0
  return (
    top + rect.height > 0 &&
    left + rect.width > 0 &&
    top < view.innerHeight &&
    left < view.innerWidth
  )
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
 * Whether an element is the one a target names, on screen or not.
 *
 * @internal
 */
export function matchesGuideTarget(element: Element, target: StudioGuideTarget): boolean {
  if ('anchor' in target) return element.getAttribute(TOUR_ANCHOR_ATTRIBUTE) === target.anchor
  return element.matches(target.selector)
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

function overlapsAny(rect: TourRect, others: TourRect[]): boolean {
  return others.some(
    (other) =>
      rect.left < other.left + other.width &&
      other.left < rect.left + rect.width &&
      rect.top < other.top + other.height &&
      other.top < rect.top + rect.height,
  )
}

/**
 * Where a "Show me" card sits next to the lit rect, for a card of `card` size: below, above, to
 * the right or to the left, the first side with room that covers none of `avoid` (the labelled
 * parts of a surface and their labels). With no such side, the first side with room; with room
 * nowhere (a lit area that fills the screen), the bottom centre, over the lit area. Kept inside
 * the screen.
 *
 * @internal
 */
export function getCoachCardPosition(
  lit: TourRect,
  card: {width: number; height: number},
  viewport: {width: number; height: number},
  avoid: TourRect[] = [],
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
  const candidates: {top: number; left: number}[] = []
  const below = lit.top + lit.height + COACH_GAP
  if (below + card.height + COACH_GAP <= viewport.height) {
    candidates.push({top: below, left: clampLeft(lit.left)})
  }
  const above = lit.top - COACH_GAP - card.height
  if (above >= COACH_GAP) candidates.push({top: above, left: clampLeft(lit.left)})
  const right = lit.left + lit.width + COACH_GAP
  if (right + card.width + COACH_GAP <= viewport.width) {
    candidates.push({top: clampTop(lit.top), left: right})
  }
  const left = lit.left - COACH_GAP - card.width
  if (left >= COACH_GAP) candidates.push({top: clampTop(lit.top), left})
  const clear = candidates.find(
    (position) => !overlapsAny({...position, width: card.width, height: card.height}, avoid),
  )
  if (clear) return clear
  if (candidates.length > 0) return candidates[0]
  return {
    top: viewport.height - card.height - COACH_GAP * 2,
    left: clampLeft((viewport.width - card.width) / 2),
  }
}

/** Room a callout label is given beside what it names, in pixels. Labels are short. */
const CALLOUT_LABEL_ROOM = 240

/** Height of a callout label, in pixels. */
const CALLOUT_LABEL_HEIGHT = 28

/**
 * Where a callout label sits for the part it names, like a label in the imagery kit: to its
 * right, centred on it, 8 away; else below it; else above it. A side is skipped when the label
 * would cover another labelled part (`others`) or leave the screen.
 *
 * @internal
 */
export function getCalloutLabelPosition(
  part: TourRect,
  viewport: {width: number; height: number},
  others: TourRect[] = [],
): {top: number; left: number} {
  const width = CALLOUT_LABEL_ROOM
  const height = CALLOUT_LABEL_HEIGHT
  const left = Math.min(Math.max(8, part.left), viewport.width - width)
  const candidates = [
    {top: part.top + part.height / 2 - height / 2, left: part.left + part.width + 8},
    {top: part.top + part.height + 8, left},
    {top: part.top - 8 - height, left},
  ]
  const fits = (position: {top: number; left: number}) =>
    position.top >= 8 &&
    position.left + width <= viewport.width &&
    position.top + height <= viewport.height - 8 &&
    !overlapsAny({...position, width, height}, others)
  const chosen = candidates.find(fits)
  if (chosen) return chosen
  return {
    top: Math.min(part.top + part.height + 8, viewport.height - height - 8),
    left,
  }
}

/**
 * The smallest rect that holds all of `rects`.
 *
 * @internal
 */
export function unionRects(rects: TourRect[]): TourRect {
  const top = Math.min(...rects.map((rect) => rect.top))
  const left = Math.min(...rects.map((rect) => rect.left))
  const bottom = Math.max(...rects.map((rect) => rect.top + rect.height))
  const right = Math.max(...rects.map((rect) => rect.left + rect.width))
  return {top, left, width: right - left, height: bottom - top}
}

/**
 * Where "Show me" goes when the step's own check turns true while it runs: the current beat if it
 * introduces a surface, else the next beat that does, so the person still meets what they opened.
 * `null` when no surface is left to introduce: "Show me" ends.
 *
 * @internal
 */
export function getBeatIndexAfterStepDone(beats: StudioGuideBeat[], index: number): number | null {
  for (let next = index; next < beats.length; next++) {
    if (beats[next].kind === 'surface') return next
  }
  return null
}
