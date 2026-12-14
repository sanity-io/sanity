import {css} from '#styled-system/css'

export const rootPopover = css({
  '& [data-ui="Popover__wrapper"]': {
    overflow: 'auto',
    maxHeight: '60vh',
  },
})

/* Prevent overflow caused by change indicator */
export const contentScrollerBox = css({
  overflowX: 'hidden',
})

/* Doubled: the kit box class sets `min-height: 0` */
export const contentHeaderBox = css({
  '&&': {
    minHeight: 'auto',
  },
  'boxShadow': '0 1px 0 var(--card-shadow-outline-color)',
  'position': 'relative',
  'zIndex': 10,
})
