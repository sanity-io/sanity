import {css} from '#styled-system/css'

export const menu = css({
  '&&': {
    maxWidth: '260px',
  },
})

export const footerStack = css({
  position: 'sticky',
  bottom: 0,
  backgroundColor: 'var(--card-bg-color)',
})
