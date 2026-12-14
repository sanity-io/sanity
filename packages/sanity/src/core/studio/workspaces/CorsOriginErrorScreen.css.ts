import {css} from '#styled-system/css'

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
