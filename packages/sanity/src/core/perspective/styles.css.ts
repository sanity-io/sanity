import {css} from '#styled-system/css'

/**
 * Extends the clickable area of a control with a pseudo-element.
 * The hit area grows without changing the visual size.
 */
export const oversizedButton = css({
  '&&': {
    cursor: 'default',
  },
  '&::before': {
    content: '""',
    position: 'absolute',
    display: 'block',
    inset: '-4px',
    borderRadius: '9999px',
  },
})
