import {css} from '#styled-system/css'

export const root = css({
  'transition': 'border-color 250ms',
  'boxSizing': 'border-box',
  'position': 'relative',
  '@media (hover: hover)': {
    '& [data-ui="DragHandleCard"]': {
      opacity: 0,
    },
    '&:hover [data-ui="DragHandleCard"], &:focus-within [data-ui="DragHandleCard"]': {
      opacity: 1,
    },
  },
  // `moving` is set on the item that is being dragged, in ../common/list.tsx
  '.moving &': {
    boxShadow: `0 0 0 0,
      0 8px 17px 2px var(--card-shadow-umbra-color),
      0 3px 14px 2px var(--card-shadow-penumbra-color),
      0 5px 5px -3px var(--card-shadow-ambient-color)`,
  },
  '&[aria-selected="true"]': {
    boxShadow: '0 0 0 2px var(--card-focus-ring-color)',
  },
})

export const dragHandleCard = css({
  position: 'absolute',
  top: 0,
  left: 0,
  backgroundColor: 'var(--card-bg-color)',
  color: 'var(--card-fg-color)',
})
