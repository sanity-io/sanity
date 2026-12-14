import {css} from '#styled-system/css'

export const statusText = css({
  '& strong': {
    fontWeight: 500,
    color: 'var(--card-fg-color)',
  },
  '& time': {
    whiteSpace: 'nowrap',
  },
})
