import {css} from '#styled-system/css'

export const footerFlex = css({
  minHeight: '33px',
})

export const presenceFlex = css({
  position: 'absolute',
  top: 0,
  right: 0,
  height: '33px',
})

export const dragHandleCard = css({
  'position': 'absolute',
  'top': 0,
  'left': 0,

  '@media (hover: hover)': {
    'opacity': 0,
    '[data-array-cell-layout]:hover &': {opacity: 1},
    '[data-array-cell-layout]:focus-within &': {opacity: 1},
  },
})

export const root = css({
  'transition': 'border-color 250ms',
  'boxSizing': 'border-box',
  'position': 'relative',
  'flexDirection': 'column',

  // The list item that is being dragged (`data-array-item-moving`, see `common/list.tsx`)
  '[data-array-item-moving] &': {
    boxShadow:
      '0 0 0 0, 0 8px 17px 2px var(--card-shadow-umbra-color), 0 3px 14px 2px var(--card-shadow-penumbra-color), 0 5px 5px -3px var(--card-shadow-ambient-color)',
  },

  // `&&`: wins over the drag state above, as it follows it in the source
  '&&[aria-selected="true"]': {
    boxShadow: '0 0 0 2px var(--card-focus-ring-color)',
  },
})
