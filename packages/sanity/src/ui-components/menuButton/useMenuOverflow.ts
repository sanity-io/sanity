import {useCallback, useRef} from 'react'

/** Set on the scroller while rows are hidden above its top edge: `menuOverflowScroller` fades it. */
const SCROLL_UP_ATTRIBUTE = 'data-scroll-up'

/** Set on the scroller while rows are hidden below its bottom edge: `menuOverflowScroller` fades it. */
const SCROLL_DOWN_ATTRIBUTE = 'data-scroll-down'

/** How many frames `onOpen` waits for the menu to be shown before giving up. */
const MAX_WAIT_FRAMES = 10

/**
 * The row the menu marks as the current choice: a checked radio row, or else a row rendered with
 * `selected` (`data-selected`).
 */
function selectedRow(scroller: HTMLElement): HTMLElement | null {
  return (
    scroller.querySelector<HTMLElement>('[aria-checked="true"]') ??
    scroller.querySelector<HTMLElement>('[data-ui="MenuItem"][data-selected]')
  )
}

function updateScrollEdges(scroller: HTMLElement) {
  const hiddenAbove = scroller.scrollTop > 0.5
  const hiddenBelow = scroller.scrollTop + scroller.clientHeight < scroller.scrollHeight - 0.5
  scroller.toggleAttribute(SCROLL_UP_ATTRIBUTE, hiddenAbove)
  scroller.toggleAttribute(SCROLL_DOWN_ATTRIBUTE, hiddenBelow)
}

/**
 * For the scroll container of a menu list styled with `menuOverflowScroller`, which does the
 * sizing and the fades. Pass `scrollerRef` to the scroller and `onOpen` to the `MenuButton`.
 *
 * - Marks the scroller with `data-scroll-up` / `data-scroll-down` while rows are hidden beyond its
 *   top / bottom edge, so the class fades that edge. Updated as it scrolls and as its contents
 *   change size (a filter). Only attributes are written, never sizes, so the observer does not
 *   feed back into itself.
 * - Keeps the list where it is when the menu focuses the row under the pointer, so a scroll does
 *   not end in a jump. Keyboard focus still scrolls its row into view.
 * - When the menu opens, scrolls the list to the top, then brings the selected row into view.
 *   A closed menu stays mounted, so without this it would reopen wherever it was left.
 */
export function useMenuOverflow<T extends HTMLElement = HTMLDivElement>(): {
  scrollerRef: (element: T | null) => (() => void) | void
  onOpen: () => void
} {
  const elementRef = useRef<T | null>(null)
  const frameRef = useRef<number | undefined>(undefined)
  /** Where the list was scrolled to, as of its last scroll event or `onOpen`. */
  const scrollTopRef = useRef(0)
  /** Whether the pointer, not a key, moved the menu's focus last. */
  const pointerLedRef = useRef(false)

  const scrollerRef = useCallback((element: T | null) => {
    if (!element) return undefined
    elementRef.current = element

    // The menu focuses the row under the pointer, one frame after the pointer enters it, and the
    // focus scrolls a row that is partly clipped, or under the scroll padding of pinned rows, fully
    // into view. Rows move under a still pointer as the list scrolls, so the browser hovers a new
    // row when a scroll stops and the list would jump. While the pointer leads, a focused row keeps
    // the list where it is; after a key, focus scrolls to its row again.
    // Chromium scrolls inside `focus()`, WebKit in the next rendering update, so the list is held
    // until the next animation frame: both run before that frame paints.
    let heldScrollTop: number | undefined
    let holdFrame: number | undefined
    const restoreHeld = () => {
      if (heldScrollTop !== undefined && element.scrollTop !== heldScrollTop) {
        element.scrollTop = heldScrollTop
      }
    }
    const release = () => {
      if (holdFrame !== undefined) cancelAnimationFrame(holdFrame)
      holdFrame = undefined
      heldScrollTop = undefined
    }

    const update = () => {
      restoreHeld()
      scrollTopRef.current = element.scrollTop
      updateScrollEdges(element)
    }
    const resizeObserver = new ResizeObserver(update)
    resizeObserver.observe(element)
    for (const child of Array.from(element.children)) resizeObserver.observe(child)
    element.addEventListener('scroll', update, {passive: true})
    update()

    const handleMouseOver = () => {
      pointerLedRef.current = true
    }
    const handleKeyDown = () => {
      pointerLedRef.current = false
      release()
    }
    const handleFocusIn = (event: FocusEvent) => {
      if (!pointerLedRef.current) return
      if (!(event.target instanceof Element) || !event.target.closest('[data-ui="MenuItem"]'))
        return
      release()
      // Where the list was before this focus, as no scroll event has reported a scroll for it yet
      heldScrollTop = scrollTopRef.current
      queueMicrotask(restoreHeld)
      holdFrame = requestAnimationFrame(() => {
        restoreHeld()
        release()
      })
    }
    const ownerDocument = element.ownerDocument
    element.addEventListener('mouseover', handleMouseOver)
    element.addEventListener('focusin', handleFocusIn)
    element.addEventListener('wheel', release, {passive: true})
    ownerDocument.addEventListener('keydown', handleKeyDown, true)

    return () => {
      if (frameRef.current !== undefined) cancelAnimationFrame(frameRef.current)
      frameRef.current = undefined
      elementRef.current = null
      resizeObserver.disconnect()
      element.removeEventListener('scroll', update)
      element.removeEventListener('mouseover', handleMouseOver)
      element.removeEventListener('focusin', handleFocusIn)
      element.removeEventListener('wheel', release)
      release()
      ownerDocument.removeEventListener('keydown', handleKeyDown, true)
      element.removeAttribute(SCROLL_UP_ATTRIBUTE)
      element.removeAttribute(SCROLL_DOWN_ATTRIBUTE)
    }
  }, [])

  const onOpen = useCallback(() => {
    if (frameRef.current !== undefined) cancelAnimationFrame(frameRef.current)
    pointerLedRef.current = false
    let frames = 0
    // The open callback runs before the popover is shown, so wait for a frame where the list has a box
    const scroll = () => {
      frameRef.current = undefined
      const element = elementRef.current
      if (!element) return
      if (element.getClientRects().length === 0) {
        if (frames < MAX_WAIT_FRAMES) {
          frames += 1
          frameRef.current = requestAnimationFrame(scroll)
        }
        return
      }
      element.scrollTop = 0
      selectedRow(element)?.scrollIntoView({block: 'nearest', inline: 'nearest'})
      scrollTopRef.current = element.scrollTop
      updateScrollEdges(element)
    }
    frameRef.current = requestAnimationFrame(scroll)
  }, [])

  return {scrollerRef, onOpen}
}
