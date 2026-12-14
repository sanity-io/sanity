import {useLayoutEffect, useState} from 'react'

import {type Placement} from '../_shared/placement'

interface Rect {
  top: number
  right: number
  bottom: number
  left: number
}

type Side = 'top' | 'right' | 'bottom' | 'left'

const OPPOSITE: Record<Side, Side> = {top: 'bottom', bottom: 'top', left: 'right', right: 'left'}

/** What the boundaries ask of a popover, on top of Astryx keeping it inside the viewport. */
export interface BoundaryFit {
  /** The first of the placement and its fallbacks that fits inside the floating boundary. */
  placement: Placement
  /** Set while the content is taller than the room inside the floating boundary. */
  maxHeight: number | undefined
  /** The anchor has left the reference boundary. */
  hidden: boolean
}

const NO_FIT_NEEDED = {maxHeight: undefined, hidden: false} as const

/**
 * The part of the element's box that is on screen. The page body stands for the viewport, as
 * floating-ui's `document.body` boundary did.
 */
function visibleRect(element: HTMLElement): Rect {
  const viewport: Rect = {
    top: 0,
    left: 0,
    right: document.documentElement.clientWidth,
    bottom: window.innerHeight,
  }
  if (element === document.body || element === document.documentElement) return viewport
  const rect = element.getBoundingClientRect()
  return {
    top: Math.max(rect.top, viewport.top),
    left: Math.max(rect.left, viewport.left),
    right: Math.min(rect.right, viewport.right),
    bottom: Math.min(rect.bottom, viewport.bottom),
  }
}

function sideOf(placement: Placement): Side {
  return placement.split('-')[0] as Side
}

function roomOnSide(anchor: Rect, boundary: Rect, side: Side): number {
  switch (side) {
    case 'top':
      return anchor.top - boundary.top
    case 'bottom':
      return boundary.bottom - anchor.bottom
    case 'left':
      return anchor.left - boundary.left
    default:
      return boundary.right - anchor.right
  }
}

function isOutside(anchor: Rect, boundary: Rect): boolean {
  return (
    anchor.bottom <= boundary.top ||
    anchor.top >= boundary.bottom ||
    anchor.right <= boundary.left ||
    anchor.left >= boundary.right
  )
}

function sameFit(a: BoundaryFit, b: BoundaryFit): boolean {
  return a.placement === b.placement && a.maxHeight === b.maxHeight && a.hidden === b.hidden
}

/**
 * The boundary behaviour of the `@sanity/ui` 4 popover, which Astryx (it only keeps a popover in the
 * viewport) has no counterpart for:
 *
 * - `floatingBoundary`: the popover stays inside it. It takes the first of `placement` and
 *   `fallbackPlacements` that has room for its content, else the one with the most room, and its
 *   height is capped to the room on that side, so it never covers what the boundary leaves out (a
 *   pane's sticky header and footer).
 * - `referenceBoundary`: the popover hides while its anchor is scrolled out of the boundary.
 *
 * The geometry is measured on scroll, resize and when the popover or a boundary changes size.
 */
export function useBoundaryFit(options: {
  /** The element the popover is anchored to, or a virtual one with only a rectangle. */
  anchor: {getBoundingClientRect: () => DOMRect} | null
  body: HTMLElement | null
  fallbackPlacements: Placement[] | undefined
  floatingBoundary: HTMLElement | null | undefined
  isShown: boolean
  placement: Placement
  referenceBoundary: HTMLElement | null | undefined
}): BoundaryFit {
  const {
    anchor,
    body,
    fallbackPlacements,
    floatingBoundary,
    isShown,
    placement,
    referenceBoundary,
  } = options
  const [fit, setFit] = useState<BoundaryFit>({placement, ...NO_FIT_NEEDED})

  const isActive = isShown && Boolean(floatingBoundary || referenceBoundary)
  // Callers pass the list inline, so the effect keys on its content
  const fallbackKey = fallbackPlacements?.join(',')

  useLayoutEffect(() => {
    if (!isActive) {
      // oxlint-disable-next-line react/set-state-in-effect -- the fit of a closed popover resets, so it opens at its own placement
      setFit((current) => {
        const next = {placement, ...NO_FIT_NEEDED}
        return sameFit(current, next) ? current : next
      })
      return
    }

    const update = () => {
      if (!anchor) return
      const anchorRect = anchor.getBoundingClientRect()

      // An anchor with no box has no position to be outside of (it is not laid out yet, or not at
      // all, as in jsdom, where every rectangle is empty)
      const hasBox = anchorRect.width > 0 || anchorRect.height > 0
      const hidden =
        referenceBoundary && hasBox ? isOutside(anchorRect, visibleRect(referenceBoundary)) : false

      let nextPlacement = placement
      let maxHeight: number | undefined
      if (floatingBoundary && body) {
        const boundary = visibleRect(floatingBoundary)
        const candidates = [
          placement,
          ...(fallbackKey === undefined
            ? [OPPOSITE[sideOf(placement)] as Placement]
            : (fallbackKey.split(',').filter(Boolean) as Placement[])),
        ]
        const needs = (side: Side) =>
          side === 'top' || side === 'bottom' ? body.scrollHeight : body.offsetWidth
        let best = placement
        let bestRoom = -Infinity
        let fits = false
        for (const candidate of candidates) {
          const side = sideOf(candidate)
          const room = roomOnSide(anchorRect, boundary, side)
          if (room >= needs(side) - 1) {
            nextPlacement = candidate
            fits = true
            break
          }
          if (room > bestRoom) {
            best = candidate
            bestRoom = room
          }
        }
        if (!fits) nextPlacement = best
        const side = sideOf(nextPlacement)
        const room =
          side === 'top' || side === 'bottom'
            ? roomOnSide(anchorRect, boundary, side)
            : boundary.bottom - boundary.top
        if (room > 0 && body.scrollHeight > room + 1) maxHeight = Math.floor(room)
      }

      const next = {placement: nextPlacement, maxHeight, hidden}
      setFit((current) => (sameFit(current, next) ? current : next))
    }

    update()
    window.addEventListener('scroll', update, {capture: true, passive: true})
    window.addEventListener('resize', update)
    const observer = new ResizeObserver(update)
    if (body) observer.observe(body)
    if (floatingBoundary) observer.observe(floatingBoundary)
    if (referenceBoundary) observer.observe(referenceBoundary)
    return () => {
      window.removeEventListener('scroll', update, {capture: true})
      window.removeEventListener('resize', update)
      observer.disconnect()
    }
  }, [anchor, body, fallbackKey, floatingBoundary, isActive, placement, referenceBoundary])

  return isActive ? fit : {placement, ...NO_FIT_NEEDED}
}
