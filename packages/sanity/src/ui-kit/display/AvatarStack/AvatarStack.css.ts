import {css} from '#styled-system/css'

export const stack = css({
  '& > div': {
    boxSizing: 'border-box',
    display: 'inline-block',
    verticalAlign: 'top',
  },
  '& > div + div': {
    marginLeft: 'var(--avatar-distance)',
  },
  'listStyle': 'none',
  'margin': 0,
  'padding': 0,
  'whiteSpace': 'nowrap',
  '&:not([hidden])': {display: 'inline-block'},
})
