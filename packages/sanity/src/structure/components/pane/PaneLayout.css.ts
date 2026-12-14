import {css} from '#styled-system/css'

/** The root of a pane layout: it fades in once it has measured, and ignores the pointer while a pane resizes. */
export const paneLayoutRoot = css({
  'transition': 'opacity 200ms',
  'paddingLeft': 'env(safe-area-inset-left)',
  'paddingRight': 'env(safe-area-inset-right)',
  'opacity': 0,
  'backgroundColor': 'var(--card-bg-color)',
  'color': 'var(--card-fg-color)',

  '&[data-mounted]': {
    opacity: 1,
  },

  '&[data-resizing]': {
    pointerEvents: 'none',
  },
})
