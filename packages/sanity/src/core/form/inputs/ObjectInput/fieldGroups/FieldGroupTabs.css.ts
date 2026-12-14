import {css} from '#styled-system/css'

/**
 * Tabs on wide containers, a select on narrow ones. The breakpoint is the width of the
 * container the field groups sit in (320px, the first step of the studio's container widths).
 */
export const root = css({
  'containerType': 'inline-size',

  /* Hide on medium to large containers */
  '& [data-ui="FieldGroupSelect"]': {
    display: 'none',
  },

  '@container (max-width: 320px)': {
    /* Hide on small containers */
    '& [data-ui="TabList"]': {
      display: 'none',
    },

    /* Show on small containers */
    '& [data-ui="FieldGroupSelect"]': {
      display: 'block',
    },
  },
})
