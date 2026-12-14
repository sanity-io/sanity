import {css} from '#styled-system/css'

export const locationStack = css({
  'display': 'flex',
  'flexDirection': 'column',
  'gap': 'var(--sui-space-2)',
  'minHeight': '42px',
  'marginBottom': 'var(--sui-space-5)',

  '&:empty': {
    display: 'none',
  },
})
