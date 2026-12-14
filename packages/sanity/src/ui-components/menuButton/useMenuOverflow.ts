import {useCallback, useRef} from 'react'

/** Set on the scroller while rows are hidden above its top edge: `menuOverflowScroller` fades it. */
const SCROLL_UP_ATTRIBUTE = 'data-scroll-up'

/** Set on the scroller while rows are hidden below its bottom edge: `menuOverflowScroller` fades it. */
const SCROLL_DOWN_ATTRIBUTE = 'data-scroll-down'

/** How many frames a menu that opens waits for its list to have a box before giving up. */
const MAX_WAIT_FRAMES = 10

/** How many frames in a row an opening menu scrolls its list to the selection. */
const OPEN_FRAMES = 2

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
 * For the scroll container of a menu list (the `Menu`'s `listRef`), styled with
 * `menuOverflowStyles.scroller` (its `listXstyle`), which does the sizing and the fades. Pass
 * `scrollerRef` to the list.
 *
 * - Marks the scroller with `data-scroll-up` / `data-scroll-down` while rows are hidden beyond its
 *   top / bottom edge, so the style can fade that edge. Updated as it scrolls and as its contents
 *   change size (a filter). Only attributes are written, never sizes, so the observer does not
 *   feed back into itself.
 * - When the list mounts, which is each time the menu opens, scrolls it to the top, then brings the
 *   selected row into view. `onOpen` does the same for a list that stays mounted while its menu is
 *   closed, and is not needed for a kit `Menu`, whose content mounts on open.
 */
export function useMenuOverflow<T extends HTMLElement = HTMLDivElement>(): {
  scrollerRef: (element: T | null) => (() => void) | void
  onOpen: () => void
} {
  const elementRef = useRef<T | null>(null)
  const frameRef = useRef<number | undefined>(undefined)

  const settle = useCallback((frames: number) => {
    if (frameRef.current !== undefined) cancelAnimationFrame(frameRef.current)
    let waited = 0
    // The popup is positioned after it mounts, so wait for a frame where the list has a box, and
    // once more after that for the room the popup is given to settle
    const scroll = () => {
      frameRef.current = undefined
      const element = elementRef.current
      if (!element) return
      if (element.getClientRects().length === 0) {
        if (waited < MAX_WAIT_FRAMES) {
          waited += 1
          frameRef.current = requestAnimationFrame(scroll)
        }
        return
      }
      element.scrollTop = 0
      selectedRow(element)?.scrollIntoView({block: 'nearest', inline: 'nearest'})
      updateScrollEdges(element)
      if (frames > 1) {
        frames -= 1
        frameRef.current = requestAnimationFrame(scroll)
      }
    }
    frameRef.current = requestAnimationFrame(scroll)
  }, [])

  const scrollerRef = useCallback(
    (element: T | null) => {
      if (!element) return undefined
      elementRef.current = element

      const update = () => updateScrollEdges(element)
      const resizeObserver = new ResizeObserver(update)
      resizeObserver.observe(element)
      for (const child of Array.from(element.children)) resizeObserver.observe(child)
      element.addEventListener('scroll', update, {passive: true})
      update()
      settle(OPEN_FRAMES)

      return () => {
        if (frameRef.current !== undefined) cancelAnimationFrame(frameRef.current)
        frameRef.current = undefined
        elementRef.current = null
        resizeObserver.disconnect()
        element.removeEventListener('scroll', update)
        element.removeAttribute(SCROLL_UP_ATTRIBUTE)
        element.removeAttribute(SCROLL_DOWN_ATTRIBUTE)
      }
    },
    [settle],
  )

  const onOpen = useCallback(() => settle(1), [settle])

  return {scrollerRef, onOpen}
}
