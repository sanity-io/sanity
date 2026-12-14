import {css} from '#styled-system/css'

export const inlineBox = css({
  '&&:not([hidden])': {
    'display': 'inline',
    'alignItems': 'center',

    '&[data-changed]': {
      cursor: 'pointer',
    },
  },
})

export const previewContainer = css({
  '&&:not([hidden])': {
    'display': 'inline-flex',
    'alignItems': 'center',

    '& [data-inline-box] [data-ui="Text"], & [data-inline-box] [data-ui="Icon"]': {
      opacity: 0.5,
    },
  },
})

export const popoverContainer = css({
  minWidth: '160px',
  maxHeight: '40vh',
  overflowY: 'auto',
})
