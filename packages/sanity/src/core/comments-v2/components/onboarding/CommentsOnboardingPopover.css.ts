import {css, keyframes} from '#styled-system/css'

const fadeIn = keyframes({
  from: {opacity: 0},
  to: {opacity: 1},
})

export const root = css({
  '&&': {
    maxWidth: '280px',
  },
})

/** Fades the popover in after 500ms. */
export const popover = css({
  '&&&': {
    animation: `${fadeIn} 200ms 500ms both`,
  },
})
