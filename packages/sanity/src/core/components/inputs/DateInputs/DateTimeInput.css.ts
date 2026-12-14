import {css} from '#styled-system/css'

/** Room around the calendar button, inside the box the text input joins to its end. */
export const calendarButtonBox = css({
  padding: '5px',
})

export const calendarButton = css({
  '&&': {
    display: 'block',
  },
})
