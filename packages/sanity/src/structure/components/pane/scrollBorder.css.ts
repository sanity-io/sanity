import {css, keyframes} from '#styled-system/css'

const scrollTimeline = '--pane-scroll-timeline'
const contentScroll = '--pane-content-scroll'

const showAfterStart = keyframes({
  '0%': {borderColor: 'transparent'},
  '0.1%, 100%': {borderColor: 'var(--card-border-color)'},
})

const hideAtEnd = keyframes({
  '0%, 99.8%': {borderColor: 'var(--card-border-color)'},
  '99.9%, 100%': {borderColor: 'transparent'},
})

/**
 * For the element around a header, a footer and the `scrollBorderScroller` between them. Without
 * it, the borders follow the nearest scroll container around them.
 */
export const scrollBorderScope = css({
  timelineScope: contentScroll,
  [scrollTimeline]: contentScroll,
})

export const scrollBorderScroller = css({
  scrollTimelineName: contentScroll,
  scrollTimelineAxis: 'block',
})

/**
 * Colors a transparent border while content is scrolled behind the header. The range ends past the
 * last scroll position because browsers hold a finished animation's color when the content shrinks
 * until it no longer scrolls; an unfinished one is dropped.
 */
export const headerScrollBorder = css({
  '&:not([data-collapsed]):after': {
    animationName: showAfterStart,
    animationTimingFunction: 'linear',
    animationTimeline: `var(${scrollTimeline}, scroll(nearest block))`,
    animationRangeEnd: 'calc(100% + 1px)',
  },
})

/** Draws a border, without taking up space, while there is more content below the footer. */
export const footerScrollBorder = css({
  '&:before': {
    content: '""',
    display: 'block',
    position: 'absolute',
    left: 0,
    right: 0,
    top: '-1px',
    borderTop: '1px solid transparent',
    pointerEvents: 'none',
    animationName: hideAtEnd,
    animationTimingFunction: 'linear',
    animationTimeline: `var(${scrollTimeline}, scroll(nearest block))`,
  },
})
