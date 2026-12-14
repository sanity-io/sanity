import {css} from '#styled-system/css'

/**
 * Shows the short form of the time zone button, and the long form once the element is at least
 * 900px wide (`data-eq-min` holds `2`, the index of the 900px studio breakpoint). The forms are
 * `Box`es, which set their own `display`, so the selectors repeat the class to win over it.
 */
export const timeZoneButtonElementQuery = css({
  '&& .button-small': {display: 'block'},
  '&& .button-large': {display: 'none'},

  '&&[data-eq-min~="2"]': {
    '& .button-small': {display: 'none'},
    '& .button-large': {display: 'block'},
  },
})
