import {css} from '#styled-system/css'

/**
 * The popover is its own scroll container. It is a flex column and `constrainSize` caps its
 * height with a class of its own, so the cap here is doubled to win.
 */
export const rootPopover = css({
  '&&': {
    maxHeight: '60vh',
  },
})

/** Prevents overflow caused by the change indicator. */
export const contentScrollerBox = css({
  overflowX: 'hidden',
})

export const contentHeaderBox = css({
  boxShadow: '0 1px 0 var(--card-shadow-outline-color)',
  position: 'relative',
  zIndex: 10,
  minHeight: 'auto',
})
