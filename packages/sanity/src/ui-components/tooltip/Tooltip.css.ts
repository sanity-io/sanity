import {css} from '#styled-system/css'

/**
 * The surface of a tooltip: a native `popover="hint"` box, cleared of the UA border and padding,
 * that fades and scales in like `@sanity/ui` 5's tooltips. It never takes the pointer, so moving
 * onto it cannot keep it open.
 */
export const tooltip = css({
  'border': 'none',
  'pointerEvents': 'none',
  'maxWidth': 'min(24rem, calc(100dvw - 1rem))',
  'overflow': 'visible',
  'backgroundColor': 'var(--card-bg-color)',
  'color': 'var(--card-fg-color)',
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
