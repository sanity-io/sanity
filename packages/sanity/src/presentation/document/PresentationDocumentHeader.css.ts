import {css} from '#styled-system/css'

export const locationStack = css({
  'display': 'flex',
  'flexDirection': 'column',
  'gap': '{spacing.2}',
  'minHeight': '2.625rem',
  'marginBottom': '{spacing.5}',

  '&:empty': {display: 'none'},
})
