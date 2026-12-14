import {css, keyframes} from '#styled-system/css'

const fadeIn = keyframes({
  from: {opacity: 0},
  to: {opacity: 1},
})

export const root = css({
  maxWidth: '280px',
})

// Fade in the popover after 500ms
export const fadeInPopover = css({
  opacity: 0,
  animation: `${fadeIn} 200ms 500ms forwards`,
})
