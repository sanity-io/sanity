import {css, keyframes} from '#styled-system/css'

const rotate = keyframes({
  '0%': {transform: 'rotate(0)'},
  '100%': {transform: 'rotate(360deg)'},
})

export const arrowsPath = css({
  transformOrigin: 'center',
})

export const rotateGroup = css({
  'transformOrigin': 'center',
  '&[data-rotate]': {
    animation: `${rotate} 1s ease-in-out infinite`,
  },
})
