import {css} from '#styled-system/css'

export const statusBox = css({
  whiteSpace: 'nowrap',
})

export const descriptionText = css({
  '&&': {
    color: 'var(--card-muted-fg-color)',
    // Two lines of `--sui-body-1`
    maxHeight: '38px',
  },
})
