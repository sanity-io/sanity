import {type RefObject, useLayoutEffect, useState} from 'react'

import {type Placement, splitPlacement} from './placement'

type Side = 'top' | 'right' | 'bottom' | 'left'

interface Rect {
  top: number
  right: number
  bottom: number
  left: number
}

interface Size {
  width: number
  height: number
}

/** The room a popup needs from the edge of its boundary, in px, as in `@sanity/ui` */
const PADDING = 4

/** The gap between the reference and the popup, in px */
const SIDE_OFFSET = 4

function placementRect(reference: Rect, size: Size, placement: Placement, offset: number): Rect {
  const {side, align} = splitPlacement(placement)
  const referenceWidth = reference.right - reference.left
  const referenceHeight = reference.bottom - reference.top

  let left: number
  let top: number
  if (side === 'top' || side === 'bottom') {
    top = side === 'top' ? reference.top - offset - size.height : reference.bottom + offset
    left =
      align === 'start'
        ? reference.left
        : align === 'end'
          ? reference.right - size.width
          : reference.left + (referenceWidth - size.width) / 2
  } else {
    left = side === 'left' ? reference.left - offset - size.width : reference.right + offset
    top =
      align === 'start'
        ? reference.top
        : align === 'end'
          ? reference.bottom - size.height
          : reference.top + (referenceHeight - size.height) / 2
  }
  return {top, left, bottom: top + size.height, right: left + size.width}
}

/** How far `rect` sticks out of `boundary` on each side, negative when there is room to spare */
function overflowOf(rect: Rect, boundary: Rect, padding: number): Record<Side, number> {
  return {
    top: boundary.top + padding - rect.top,
    right: rect.right - (boundary.right - padding),
    bottom: rect.bottom - (boundary.bottom - padding),
    left: boundary.left + padding - rect.left,
  }
}

/**
 * The side of a placement the popup extends towards along its alignment axis, the one Floating UI's
 * `flip` reads second (`getAlignmentSides`): `shift` can move the popup away from it.
 */
function extensionSide(placement: Placement, reference: Rect, popup: Size): Side {
  const {side, align} = splitPlacement(placement)
  const vertical = side === 'top' || side === 'bottom'
  let sideOfEnd: Side
  let referenceLength: number
  let popupLength: number
  if (vertical) {
    sideOfEnd = align === 'start' ? 'right' : 'left'
    referenceLength = reference.right - reference.left
    popupLength = popup.width
  } else {
    sideOfEnd = align === 'start' ? 'bottom' : 'top'
    referenceLength = reference.bottom - reference.top
    popupLength = popup.height
  }
  if (referenceLength <= popupLength) return sideOfEnd
  const opposite: Record<Side, Side> = {top: 'bottom', bottom: 'top', left: 'right', right: 'left'}
  return opposite[sideOfEnd]
}

/**
 * The placement the popup takes, as the `flip` middleware of Floating UI (what `@sanity/ui` v4 used)
 * chooses it: the first of `placement` and `fallbackPlacements` that fits, which is when the popup
 * sticks out of the boundary neither on the side it is placed on nor at either end along that side.
 * When none does, the placements that at least fit on their own side come first, the one that sticks
 * out the least at the end it extends towards winning: `shift` brings the rest into view. When no
 * placement fits on its own side the one that sticks out the least in total wins (`bestFit`).
 *
 * Base UI has no list of fallback placements: it can only flip to the opposite side, then to the
 * other axis. So the kit decides, and gives Base UI the placement that fits.
 *
 * @internal
 */
export function resolvePlacement(options: {
  boundary: Rect
  fallbackPlacements: Placement[]
  padding?: number
  placement: Placement
  popup: Size
  reference: Rect
  sideOffset?: number
}): Placement {
  const {
    boundary,
    fallbackPlacements,
    padding = PADDING,
    placement,
    popup,
    reference,
    sideOffset = SIDE_OFFSET,
  } = options

  const candidates = [placement, ...fallbackPlacements.filter((fallback) => fallback !== placement)]
  const measured: {
    candidate: Placement
    extension: number
    fitsOnSide: boolean
    total: number
  }[] = []

  for (const candidate of candidates) {
    const overflow = overflowOf(
      placementRect(reference, popup, candidate, sideOffset),
      boundary,
      padding,
    )
    const {side} = splitPlacement(candidate)
    const vertical = side === 'top' || side === 'bottom'
    // The side the popup is on, and both ends along that side
    const checked = [
      overflow[side],
      ...(vertical ? [overflow.left, overflow.right] : [overflow.top, overflow.bottom]),
    ]
    if (checked.every((value) => value <= 0)) return candidate

    measured.push({
      candidate,
      extension: overflow[extensionSide(candidate, reference, popup)],
      fitsOnSide: overflow[side] <= 0,
      total: checked.reduce((sum, value) => sum + Math.max(0, value), 0),
    })
  }

  const fitsOnSide = measured
    .filter((entry) => entry.fitsOnSide)
    .toSorted((a, b) => a.extension - b.extension)
  if (fitsOnSide[0]) return fitsOnSide[0].candidate

  return measured.toSorted((a, b) => a.total - b.total)[0]?.candidate ?? placement
}

function intersect(a: Rect, b: Rect): Rect {
  return {
    top: Math.max(a.top, b.top),
    right: Math.min(a.right, b.right),
    bottom: Math.min(a.bottom, b.bottom),
    left: Math.max(a.left, b.left),
  }
}

function rectOf(element: Pick<Element, 'getBoundingClientRect'>): Rect {
  const {top, right, bottom, left} = element.getBoundingClientRect()
  return {top, right, bottom, left}
}

/**
 * The area a popup has to stay in: the viewport, the boundary element if there is one, and the
 * ancestors of the popup that clip it, as Base UI's `clipping-ancestors` boundary does.
 */
function getBoundary(boundaryElement: Element | null, positioner: Element): Rect {
  let area: Rect = {
    top: 0,
    left: 0,
    right: document.documentElement.clientWidth,
    bottom: document.documentElement.clientHeight,
  }
  if (boundaryElement) return intersect(area, rectOf(boundaryElement))

  for (let element = positioner.parentElement; element; element = element.parentElement) {
    if (element === document.body || element === document.documentElement) continue
    const {overflowX, overflowY, position} = getComputedStyle(element)
    if (position === 'fixed') break
    if (overflowX !== 'visible' || overflowY !== 'visible') {
      area = intersect(area, rectOf(element))
    }
  }
  return area
}

/**
 * The size the popup would have with no room constraints: what it renders without the `max-width` and
 * `max-height` Base UI sets from the room of the side it is on, plus what its content would need
 * where it is clipped (`overflow`).
 *
 * Measured where it is, the popup is as high as the room of its side. Which side fits then depends on
 * which side it is on: a popup that fits below its reference at the height it has there is measured
 * on the other side at the height it has there, which does not fit, and it flips back, for good.
 * `@sanity/ui` v4 did not constrain a popup that was not `constrainSize`, so its flip saw the same
 * size from every side.
 */
function getPopupSize(popup: HTMLElement): Size {
  const {maxHeight, maxWidth} = popup.style
  // Without the constraints a scrolled list fits and the browser resets its scroll position, which
  // restoring the constraints does not bring back
  const scrolled: [Element, number, number][] = []
  for (const element of [popup, ...popup.querySelectorAll('*')]) {
    if (element.scrollTop || element.scrollLeft) {
      scrolled.push([element, element.scrollTop, element.scrollLeft])
    }
  }
  popup.style.maxHeight = 'none'
  popup.style.maxWidth = 'none'
  try {
    // Layout sizes: an enter transition scales the popup, which `getBoundingClientRect()` reports
    const {offsetWidth: width, offsetHeight: height} = popup
    const wrapper = popup.querySelector<HTMLElement>('[data-ui="Popover__wrapper"]')
    // A tooltip has no wrapper: its content wraps at its `max-width`, which is removed
    if (!wrapper) return {width, height}
    return {
      width: Math.max(width, width - wrapper.clientWidth + wrapper.scrollWidth),
      height: Math.max(height, height - wrapper.clientHeight + wrapper.scrollHeight),
    }
  } finally {
    popup.style.maxHeight = maxHeight
    popup.style.maxWidth = maxWidth
    for (const [element, top, left] of scrolled) {
      element.scrollTop = top
      element.scrollLeft = left
    }
  }
}

/**
 * The placement of a popover that has `fallbackPlacements`, measured the way `@sanity/ui` v4's
 * `flip` did and kept up to date while the popover is open: it changes with the size of the popup
 * and of the reference, the scroll position and the window. Without `fallbackPlacements` it is
 * `placement`, and Base UI flips on its own.
 *
 * @internal
 */
export function useFallbackPlacement(options: FallbackPlacementOptions): Placement {
  return useFallbackPlacementState(options).placement
}

interface FallbackPlacementOptions {
  boundary: Element | null
  fallbackPlacements: Placement[] | undefined
  placement: Placement
  /** The popup inside the positioner, a popover's by default */
  popupSelector?: string
  positioner: RefObject<HTMLElement | null>
  reference: Pick<Element, 'getBoundingClientRect'> | null
}

/**
 * `useFallbackPlacement`, and whether the placement is the one measured for the popup yet. Until it
 * is, a popup that shows is on the side that was asked for, which may be the one with no room.
 *
 * @internal
 */
export function useFallbackPlacementState(options: FallbackPlacementOptions): {
  placement: Placement
  settled: boolean
} {
  const {
    boundary,
    fallbackPlacements,
    placement,
    popupSelector = '[data-ui="Popover"]',
    positioner,
    reference,
  } = options
  const [resolved, setResolved] = useState<{key: string; placement: Placement} | null>(null)
  // Call sites pass a new array on every render
  const fallbackKey = fallbackPlacements?.join(',')
  const key = `${placement}|${fallbackKey}`

  useLayoutEffect(() => {
    const element = positioner.current
    const popup = element?.querySelector(popupSelector)
    if (fallbackKey === undefined || !element || !(popup instanceof HTMLElement) || !reference) {
      return undefined
    }
    const fallbacks = fallbackKey ? (fallbackKey.split(',') as Placement[]) : []

    let frame = 0
    let idleFrame = 0
    const update = () => {
      const size = getPopupSize(popup)
      // A popup that is not painted has no size to place. If it still has none a frame later there
      // is no layout to wait for (a test DOM), and nothing to show in the wrong place
      if (size.width === 0 && size.height === 0) {
        cancelAnimationFrame(idleFrame)
        idleFrame = requestAnimationFrame(() => {
          idleFrame = requestAnimationFrame(() => {
            const idle = getPopupSize(popup)
            if (idle.width === 0 && idle.height === 0) {
              setResolved((current) => (current?.key === key ? current : {key, placement}))
            }
          })
        })
        return
      }
      cancelAnimationFrame(idleFrame)
      const next = resolvePlacement({
        boundary: getBoundary(boundary, element),
        fallbackPlacements: fallbacks,
        placement,
        popup: size,
        reference: rectOf(reference),
      })
      setResolved((current) =>
        current?.key === key && current.placement === next ? current : {key, placement: next},
      )
    }
    const schedule = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(update)
    }

    update()
    const observer = new ResizeObserver(schedule)
    observer.observe(popup)
    if (reference instanceof Element) observer.observe(reference)
    window.addEventListener('resize', schedule)
    // What scrolls inside the popup does not move it. Measuring it takes its `max-height` off for a
    // moment, which can scroll a menu in it, and that must not measure it again
    const scheduleOutside = (event: Event) => {
      if (event.target instanceof Node && popup.contains(event.target)) return
      schedule()
    }
    document.addEventListener('scroll', scheduleOutside, {capture: true, passive: true})
    return () => {
      cancelAnimationFrame(frame)
      cancelAnimationFrame(idleFrame)
      observer.disconnect()
      window.removeEventListener('resize', schedule)
      document.removeEventListener('scroll', scheduleOutside, {capture: true})
    }
  }, [boundary, fallbackKey, key, placement, popupSelector, positioner, reference])

  if (fallbackKey === undefined) return {placement, settled: true}
  return resolved?.key === key
    ? {placement: resolved.placement, settled: true}
    : {placement, settled: false}
}
