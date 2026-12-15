import {css, keyframes} from '#styled-system/css'

const spin = keyframes({
  from: {transform: 'rotate(0deg)'},
  to: {transform: 'rotate(360deg)'},
})

export const spinner = css({
  'animation': `${spin} 0.5s linear infinite`,
  '@media (prefers-reduced-motion: reduce)': {animationDuration: '1.5s'},
})
