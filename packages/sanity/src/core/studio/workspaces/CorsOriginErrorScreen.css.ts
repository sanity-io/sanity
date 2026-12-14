import {css} from '#styled-system/css'

export const centeredContainer = css({
  '&&': {
    minHeight: '100vh',
    boxSizing: 'border-box',
  },
})

export const contentWrapper = css({
  '&&': {
    width: '100%',
    maxWidth: '640px',
  },
})

export const helpLink = css({
  'color': 'var(--card-link-fg-color)',
  'textDecoration': 'none',
  'display': 'inline-flex',
  'alignItems': 'center',
  'gap': '0.25em',
  '&:hover': {
    textDecoration: 'underline',
  },
})
