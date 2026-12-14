import {css} from '#styled-system/css'

export const statusText = css({
  '&&': {
    'color': 'var(--card-muted-fg-color)',
    '& em': {
      color: 'var(--card-fg-color)',
      fontWeight: 500,
      fontStyle: 'normal',
    },
  },
})
