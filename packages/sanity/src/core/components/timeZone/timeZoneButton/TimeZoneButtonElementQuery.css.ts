import {css} from '#styled-system/css'

export const timeZoneButtonElementQuery = css({
  '& .button-small': {
    display: 'block',
  },
  '& .button-large': {
    display: 'none',
  },

  '&[data-eq-min~="2"]': {
    '& .button-small': {
      display: 'none',
    },
    '& .button-large': {
      display: 'block',
    },
  },
})
