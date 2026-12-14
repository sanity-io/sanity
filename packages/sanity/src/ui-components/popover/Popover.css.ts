import {css} from '#styled-system/css'

/**
 * The surface of a controlled popover: the native popover box with the UA's border, padding and
 * `Canvas` colours reset. A popover that sets no tone reads the `--card-*` variables it inherits;
 * one that sets a tone takes the paint from its `sanity-tone-*` class instead.
 *
 * It fades and scales in like `@sanity/ui` 5's own popovers: hidden until `:popover-open`, with
 * `@starting-style` giving the transition its start.
 */
export const popover = css({
  'display': 'flex',
  'flexDirection': 'column',
  'border': 'none',
  'minWidth': 0,
  'minHeight': 0,
  'visibility': 'hidden',
  'opacity': 0,
  'scale': '0.9',
  'transition': 'none',
  '&:popover-open': {
    'visibility': 'visible',
    'opacity': 1,
    'scale': '1',
    'transition': 'var(--sui-fade-in-transition)',
    '@starting-style': {
      visibility: 'hidden',
      opacity: 0,
      scale: '0.9',
    },
  },
})

/** Paints a popover that sets no tone with the colours it inherits. */
export const inheritedSurface = css({
  backgroundColor: 'var(--card-bg-color)',
  color: 'var(--card-fg-color)',
})

/**
 * `constrainSize`: the popover never outgrows the viewport, and its content shrinks with it
 * (a menu list scrolls) instead of the popover overflowing the screen.
 */
export const constrainedSize = css({
  maxHeight: 'calc(100dvh - 2rem)',
  maxWidth: 'calc(100dvw - 2rem)',
})

/** `matchReferenceWidth`: the popover is as wide as the element it is anchored to. */
export const matchesReferenceWidth = css({
  width: 'anchor-size(width)',
})
