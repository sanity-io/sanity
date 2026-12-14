import {css} from '#styled-system/css'

export const truncateBadge = css({
  '&&': {
    display: 'block',
    minWidth: 0,
  },
  '&& > span': {
    display: 'block',
    whiteSpace: 'nowrap',
    textOverflow: 'ellipsis',
    overflow: 'clip',
  },
})

export const checkingSpinner = css({
  '&&': {
    position: 'absolute',
    right: 0,
  },
})
