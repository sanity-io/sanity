import {css} from '#styled-system/css'

export const decorator = css({
  'display': 'inline',
  '&[data-decoration="strong"]': {
    fontWeight: 'bold',
  },
  '&[data-decoration="em"]': {
    fontStyle: 'italic',
  },
  '&[data-decoration="underline"]': {
    textDecoration: 'underline',
  },
  '&[data-decoration="overline"]': {
    textDecoration: 'overline',
  },
  '&[data-decoration="strike-through"]': {
    textDecoration: 'line-through',
  },
  '&[data-decoration="code"]': {
    fontFamily: 'var(--sui-mono)',
    background: 'var(--sanity-color-surface-default-muted-bg)',
  },
})
