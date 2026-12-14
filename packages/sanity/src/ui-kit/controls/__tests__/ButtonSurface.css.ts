import {css} from '#styled-system/css'

/** What a call site writes to keep the colours of the card on a hovered button: `&&`, no more */
export const keepCardColors = css({
  '&&': {
    '--card-bg-color': 'rgb(255, 0, 255)',
    '--card-fg-color': 'rgb(0, 255, 255)',
  },
})
