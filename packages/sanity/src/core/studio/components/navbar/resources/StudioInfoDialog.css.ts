import {css} from '#styled-system/css'

export const monogramContainer = css({
  height: '75px',
  width: '75px',
})

export const truncateBadge = css({
  '&&': {
    display: 'block',
  },
  '& [data-ui="Text"]': {
    display: 'block',
    whiteSpace: 'nowrap',
    textOverflow: 'ellipsis',
    overflow: 'clip',
  },
})
