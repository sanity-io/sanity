import {css, keyframes} from '#styled-system/css'

const fadeIn = keyframes({
  from: {opacity: 0},
  to: {opacity: 1},
})

const fadeOut = keyframes({
  from: {opacity: 1},
  to: {opacity: 0},
})

/**
 * For the scroll container of a menu list.
 *
 * The list grows to 400px and then scrolls. Rows are 33.5px with 4px between them and the list
 * keeps 4px at each end, so 400px ends roughly half way through the 11th row: the cut row shows
 * there is more. A popover with `constrainSize` caps the menu to the room it has, and the list
 * shrinks with it, since it sits in a flex column with `min-height: 0`.
 *
 * While rows are hidden beyond an edge of the list, that edge fades: a `--menu-fade-size` gradient
 * from transparent to the menu's background, stuck to the list's visible area. A negative margin
 * cancels its height so it takes no room, and it does not catch the pointer. Pinned rows
 * (`z-index: 2`) stay above it.
 *
 * The fades follow the list's own scroll timeline: the top one shows over the first
 * `--menu-fade-size` of scrolling, the bottom one goes over the last. A list that does not scroll
 * has no active timeline, so neither shows. Browsers without scroll-driven animations show no
 * fades.
 *
 * No `scroll-padding`: the menu focuses the row under the pointer, and padding would make that
 * focus scroll the list when a scroll stops on a row near its edge.
 */
export const menuOverflowScroller = css({
  // The height of each edge fade: one name for the fade, its sticky box and the margin that cancels it
  '--menu-fade-size': '24px',
  'overflowX': 'hidden',
  'maxHeight': '400px',
  '&::before, &::after': {
    content: '""',
    display: 'block',
    flexShrink: 0,
    height: 'var(--menu-fade-size)',
    opacity: 0,
    pointerEvents: 'none',
    position: 'sticky',
    zIndex: 1,
  },
  '&::before': {
    top: 0,
    marginBottom: 'calc(-1 * var(--menu-fade-size))',
    background: 'linear-gradient(to top, transparent, var(--card-bg-color))',
  },
  '&::after': {
    bottom: 0,
    marginTop: 'calc(-1 * var(--menu-fade-size))',
    background: 'linear-gradient(to bottom, transparent, var(--card-bg-color))',
  },
  '@supports (animation-timeline: scroll())': {
    // Longhands only: the `animation` shorthand would reset the timeline and the range
    '&::before, &::after': {
      animationFillMode: 'both',
      animationTimeline: 'scroll(nearest block)',
      animationTimingFunction: 'linear',
    },
    '&::before': {
      animationName: fadeIn,
      animationRangeStart: '0',
      animationRangeEnd: 'var(--menu-fade-size)',
    },
    '&::after': {
      animationName: fadeOut,
      animationRangeStart: 'calc(100% - var(--menu-fade-size))',
      animationRangeEnd: '100%',
    },
  },
})
