import {css} from '#styled-system/css'

export const root = css({
  /* Hide on small screens */
  '&[data-eq-max~="0"] [data-ui="TabList"]': {
    display: 'none',
  },

  /* Hide on medium to large screens */
  '& [data-ui="Select"]': {
    display: 'none',
  },

  /* Show on small screens */
  '&[data-eq-max~="0"] [data-ui="Select"]': {
    display: 'block',
  },
})
