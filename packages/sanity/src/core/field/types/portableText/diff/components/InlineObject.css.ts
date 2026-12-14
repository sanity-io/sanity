import {css} from '#styled-system/css'

export const inlineObjectWrapper = css({
  '&&:not([hidden])': {
    'display': 'inline',
    'cursor': 'pointer',
    'whiteSpace': 'nowrap',
    'alignItems': 'center',

    '&[data-removed]': {
      textDecoration: 'line-through',
    },

    '& [data-inline-box]': {
      display: 'inline-flex',
    },
  },
})
