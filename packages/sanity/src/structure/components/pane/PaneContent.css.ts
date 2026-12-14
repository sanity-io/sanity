import {css} from '#styled-system/css'

export const paneContentRoot = css({
  '&&': {
    position: 'relative',
    outline: 'none',
    backgroundColor: 'var(--card-bg-color)',
    color: 'var(--card-fg-color)',
  },
})
