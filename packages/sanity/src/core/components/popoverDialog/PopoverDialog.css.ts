import {css} from '#styled-system/css'

/**
 * Makes the popover scrollable if it overflows the viewport. Reserves space for the scrollbar so
 * content that grows past the viewport (e.g. when switching tabs) doesn't cause a horizontal
 * layout shift. The popover is positioned, so it is the `offsetParent` of its content, which
 * change-connector geometry relies on to subtract its `scrollTop`.
 */
export const popover = css({
  scrollbarGutter: 'stable',
})

/**
 * The header sticks, so that it is always visible when scrolling. `Layer` sets
 * `position: relative` inline, so `PopoverDialog` sets `position: sticky` inline too.
 */
export const stickyLayer = css({
  background: 'var(--card-bg-color)',
  borderBottom: '1px solid var(--card-border-color)',
  borderTopLeftRadius: 'var(--sanity-radius-3)',
  borderTopRightRadius: 'var(--sanity-radius-3)',
  top: 0,
  width: '100%',
})
