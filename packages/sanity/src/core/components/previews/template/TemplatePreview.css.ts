import {css} from '#styled-system/css'

export const templateRoot = css({
  '&&': {
    height: '100%',
  },

  '& a': {
    color: 'currentColor',
    textDecoration: 'none',
  },

  '& svg[data-sanity-icon]': {
    margin: 0,
  },
})
