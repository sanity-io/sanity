import {css, keyframes} from '#styled-system/css'

export const arrows = css({
  transformOrigin: 'center',
})

const rotateAnimation = keyframes({
  '0%': {transform: 'rotate(0)'},
  '100%': {transform: 'rotate(360deg)'},
})

export const rotateGroup = css({
  'transformOrigin': 'center',

  '&[data-rotate]': {
    animationName: rotateAnimation,
    animationDuration: '1s',
    animationTimingFunction: 'ease-in-out',
    animationIterationCount: 'infinite',
  },
})
