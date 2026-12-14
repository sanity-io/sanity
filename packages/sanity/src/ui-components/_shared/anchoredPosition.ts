import {type Placement} from './placement'

export interface Rect {
  top: number
  right: number
  bottom: number
  left: number
}

export type Side = 'top' | 'right' | 'bottom' | 'left'

/** Anything with a rectangle: an element, or a `@sanity/ui` 4 "virtual element" (a text range). */
export interface Rectangular {
  getBoundingClientRect: () => DOMRect
}

const OPPOSITE: Record<Side, Side> = {top: 'bottom', bottom: 'top', left: 'right', right: 'left'}

export function sideOf(placement: Placement): Side {
  return placement.split('-')[0] as Side
}

function alignmentOf(placement: Placement): 'start' | 'center' | 'end' {
  const [, align] = placement.split('-') as [Side, 'start' | 'end' | undefined]
  return align ?? 'center'
}

function isVertical(side: Side): boolean {
  return side === 'top' || side === 'bottom'
}

function roomOnSide(anchor: Rect, boundary: Rect, side: Side, offset: number): number {
  switch (side) {
    case 'top':
      return anchor.top - offset - boundary.top
    case 'bottom':
      return boundary.bottom - anchor.bottom - offset
    case 'left':
      return anchor.left - offset - boundary.left
    default:
      return boundary.right - anchor.right - offset
  }
}

function clamp(value: number, min: number, max: number): number {
  // A box larger than the room starts at the room's start edge
  return Math.max(min, Math.min(value, max))
}

/** The viewport, less a gutter on every edge. */
export function viewportRect(gutter = 0): Rect {
  return {
    top: gutter,
    left: gutter,
    right: document.documentElement.clientWidth - gutter,
    bottom: window.innerHeight - gutter,
  }
}

/**
 * The part of the element's box that is on screen. The page body stands for the viewport, as
 * floating-ui's `document.body` boundary did.
 */
export function visibleRect(element: HTMLElement): Rect {
  const viewport = viewportRect()
  if (element === document.body || element === document.documentElement) return viewport
  const rect = element.getBoundingClientRect()
  return {
    top: Math.max(rect.top, viewport.top),
    left: Math.max(rect.left, viewport.left),
    right: Math.min(rect.right, viewport.right),
    bottom: Math.min(rect.bottom, viewport.bottom),
  }
}

export function isOutside(anchor: Rect, boundary: Rect): boolean {
  return (
    anchor.bottom <= boundary.top ||
    anchor.top >= boundary.bottom ||
    anchor.right <= boundary.left ||
    anchor.left >= boundary.right
  )
}

export interface AnchoredPosition {
  /** The placement taken: the requested one, or the first fallback with room. */
  placement: Placement
  /** Viewport coordinates of the floating box's top left corner. */
  top: number
  left: number
  /** Set when the box is taller than the room on the side it takes. */
  maxHeight: number | undefined
}

/**
 * Places a floating box of `size` beside `anchor`, inside `boundary`, as the `@sanity/ui` 4 popover
 * (floating-ui's `flip`, `shift` and `size`) did:
 *
 * - it takes the first of `placement` and `fallbackPlacements` with room for the box on that side
 *   (the opposite side when there is no list), else the one with the most room;
 * - a box taller than the room on that side gets a `maxHeight` of the room;
 * - on the other axis it is aligned to the anchor's start, centre or end, then shifted to stay
 *   inside the boundary.
 *
 * Placements are physical: `left` is the left side in either writing direction, as in v4.
 */
export function computeAnchoredPosition(options: {
  anchor: Rect
  boundary: Rect
  size: {width: number; height: number}
  placement: Placement
  fallbackPlacements?: Placement[]
  /** The gap between the anchor and the box. */
  offset?: number
}): AnchoredPosition {
  const {anchor, boundary, size, placement, offset = 0} = options
  const candidates = [
    placement,
    ...(options.fallbackPlacements ?? [OPPOSITE[sideOf(placement)] as Placement]),
  ]

  let taken = placement
  let bestRoom = -Infinity
  let fits = false
  for (const candidate of candidates) {
    const side = sideOf(candidate)
    const room = roomOnSide(anchor, boundary, side, offset)
    if (room >= (isVertical(side) ? size.height : size.width) - 1) {
      taken = candidate
      fits = true
      break
    }
    if (room > bestRoom) {
      taken = candidate
      bestRoom = room
    }
  }

  const side = sideOf(taken)
  const room = isVertical(side)
    ? roomOnSide(anchor, boundary, side, offset)
    : boundary.bottom - boundary.top
  const maxHeight = !fits || !isVertical(side) ? capHeight(size.height, room) : undefined
  const height = maxHeight ?? size.height
  const width = size.width
  const align = alignmentOf(taken)

  if (isVertical(side)) {
    const top = side === 'bottom' ? anchor.bottom + offset : anchor.top - offset - height
    const aligned =
      align === 'start'
        ? anchor.left
        : align === 'end'
          ? anchor.right - width
          : anchor.left + (anchor.right - anchor.left - width) / 2
    return {
      placement: taken,
      top,
      left: clamp(aligned, boundary.left, boundary.right - width),
      maxHeight,
    }
  }

  const left = side === 'right' ? anchor.right + offset : anchor.left - offset - width
  const aligned =
    align === 'start'
      ? anchor.top
      : align === 'end'
        ? anchor.bottom - height
        : anchor.top + (anchor.bottom - anchor.top - height) / 2
  return {
    placement: taken,
    top: clamp(aligned, boundary.top, boundary.bottom - height),
    left,
    maxHeight,
  }
}

function capHeight(height: number, room: number): number | undefined {
  return room > 0 && height > room + 1 ? Math.floor(room) : undefined
}

/** What a tracked layer reports to its owner on every change. */
export interface AnchoredLayout {
  placement: Placement
  /** The cap on the content's height, set while the content is taller than the room. */
  maxHeight: number | undefined
  /** The anchor has left the reference boundary. */
  hidden: boolean
  /** The anchor's width, rounded. */
  anchorWidth: number | undefined
}

export function sameLayout(a: AnchoredLayout, b: AnchoredLayout): boolean {
  return (
    a.placement === b.placement &&
    a.maxHeight === b.maxHeight &&
    a.hidden === b.hidden &&
    a.anchorWidth === b.anchorWidth
  )
}

/**
 * The inline styles that place a top-layer element at viewport coordinates. They also undo what an
 * Astryx layer in anchor mode sets (its `anchor()` insets, clearance margins, position fallbacks
 * and self alignment), so the measured position is the only one in effect in every engine.
 */
function writePosition(layer: HTMLElement, top: number, left: number): void {
  const values: [string, string][] = [
    ['top', `${top}px`],
    ['left', `${left}px`],
    ['right', 'auto'],
    ['bottom', 'auto'],
    ['margin', '0px'],
    ['position-try-fallbacks', 'none'],
    ['position-anchor', 'none'],
    ['justify-self', 'normal'],
    ['align-self', 'normal'],
  ]
  // Only what differs is written: a write invalidates the layer's style even with the same value.
  // Astryx can write its self alignment again on a render, so this runs on every update.
  for (const [property, value] of values) {
    if (layer.style.getPropertyValue(property) !== value) layer.style.setProperty(property, value)
  }
}

/** The gutter Astryx keeps between a layer and the viewport edges (its `--spacing-4`). */
function readGutter(layer: HTMLElement): number {
  const value = Number.parseFloat(getComputedStyle(layer).getPropertyValue('--spacing-4'))
  return Number.isFinite(value) ? value : 16
}

/**
 * Positions a top-layer overlay (a native popover) against its anchor with measured coordinates,
 * every frame while it is tracked, and reports the layout to its owner.
 *
 * CSS anchor positioning, which Astryx's layers use, is missing in older engines (Chrome before
 * 125) and misplaces a layer whose anchor sits in a scrolled container in Firefox. Measuring keeps
 * one code path in every engine. It runs on animation frames, so it follows an anchor that moves
 * for any reason (a scroll, a layout change, an animation) without a listener for each.
 *
 * Returns a function that stops tracking.
 */
export function trackAnchoredLayer(options: {
  anchor: () => Rectangular | null
  /** The positioned element: the popover in the top layer. */
  layer: () => HTMLElement | null
  /**
   * The element whose content may scroll, and whose height a `maxHeight` caps. Its scroll height
   * counts as the layer's natural height. Defaults to the layer.
   */
  content?: () => HTMLElement | null
  placement: Placement
  fallbackPlacements?: Placement[]
  /** The layer stays inside it, instead of inside the viewport. */
  floatingBoundary?: HTMLElement | null
  /** The layer reports `hidden` while its anchor is outside it. */
  referenceBoundary?: HTMLElement | null
  offset?: number
  onLayout?: (layout: AnchoredLayout) => void
}): () => void {
  const {placement, fallbackPlacements, floatingBoundary, referenceBoundary, offset, onLayout} =
    options
  let frame = 0
  let isStopped = false
  let gutter: number | undefined
  let last: AnchoredLayout | undefined
  let lastLayer: HTMLElement | null = null

  // A layer can open after this runs (Astryx defers a show until its anchor is laid out). It is
  // placed in a microtask after it opens, before the frame paints it at the top layer's origin.
  const handleBeforeToggle = (event: Event) => {
    if ((event as ToggleEvent).newState === 'open') queueMicrotask(update)
  }

  function update() {
    if (isStopped) return
    const anchor = options.anchor()
    if (!anchor) return
    const anchorRect = anchor.getBoundingClientRect()
    // An anchor with no box has no position to be outside of (it is not laid out yet, or not at
    // all, as in jsdom, where every rectangle is empty)
    const hasBox = anchorRect.width > 0 || anchorRect.height > 0
    const hidden =
      referenceBoundary && hasBox ? isOutside(anchorRect, visibleRect(referenceBoundary)) : false

    const layer = options.layer()
    if (layer !== lastLayer) {
      lastLayer?.removeEventListener('beforetoggle', handleBeforeToggle)
      layer?.addEventListener('beforetoggle', handleBeforeToggle)
      lastLayer = layer
      gutter = undefined
    }
    let layout: AnchoredLayout = {
      placement: last?.placement ?? placement,
      maxHeight: last?.maxHeight,
      hidden,
      anchorWidth: hasBox ? Math.round(anchorRect.width) : undefined,
    }
    if (layer && hasBox && layer.matches(':popover-open')) {
      gutter ??= readGutter(layer)
      const content = options.content?.() ?? layer
      // Layout sizes, not the box on screen: an entrance animation scales and moves the layer
      const overflow = Math.max(0, content.scrollHeight - content.clientHeight)
      const chrome = content === layer ? 0 : layer.offsetHeight - content.offsetHeight
      const naturalHeight = layer.offsetHeight + overflow
      const position = computeAnchoredPosition({
        anchor: anchorRect,
        boundary: floatingBoundary ? visibleRect(floatingBoundary) : viewportRect(gutter),
        size: {width: layer.offsetWidth, height: naturalHeight},
        placement,
        fallbackPlacements,
        offset,
      })
      writePosition(layer, Math.round(position.top), Math.round(position.left))
      layout = {
        ...layout,
        placement: position.placement,
        maxHeight:
          position.maxHeight === undefined ? undefined : Math.max(0, position.maxHeight - chrome),
      }
    }
    if (!last || !sameLayout(last, layout)) {
      last = layout
      onLayout?.(layout)
    }
  }

  const loop = () => {
    update()
    frame = requestAnimationFrame(loop)
  }
  update()
  queueMicrotask(update)
  frame = requestAnimationFrame(loop)
  return () => {
    isStopped = true
    cancelAnimationFrame(frame)
    lastLayer?.removeEventListener('beforetoggle', handleBeforeToggle)
  }
}
