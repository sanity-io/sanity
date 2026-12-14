import {css, keyframes} from '#styled-system/css'

const rotate = keyframes({
  from: {transform: 'rotate(0)'},
  to: {transform: 'rotate(360deg)'},
})

export const spinnerIcon = css({
  'animation': `${rotate} 0.5s linear infinite`,
  'height': 'round(1em, 2px)',
  'width': 'round(1em, 2px)',
  '@media (prefers-reduced-motion: reduce)': {animationDuration: '1.5s'},
})
