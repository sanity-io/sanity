import {css, keyframes} from '#styled-system/css'

const shimmer = keyframes({
  from: {transform: 'translateX(-100%)'},
  to: {transform: 'translateX(100%)'},
})

export const skeleton = css({
  'boxSizing': 'border-box',
  'backgroundColor': 'var(--card-skeleton-color-from)',
  'transition': 'opacity 0.2s ease-in',
  '&:not([hidden])': {display: 'block'},
})

export const visible = css({opacity: 1})
export const hidden = css({opacity: 0})

/** The shimmer is a gradient that sweeps across, unless the user asks for less motion */
export const animated = css({
  '@media screen and (prefers-reduced-motion: no-preference)': {
    'contain': 'paint',
    'maskImage': 'linear-gradient(#fff, #fff)',
    '&::after': {
      animationDuration: '2s',
      animationIterationCount: 'infinite',
      animationName: shimmer,
      animationTimingFunction: 'ease-in-out',
      backgroundImage:
        'linear-gradient(to right, transparent, var(--card-skeleton-color-to), transparent)',
      content: '""',
      inset: 0,
      pointerEvents: 'none',
      position: 'absolute',
      willChange: 'transform',
    },
  },
})

/** A text skeleton is as high as the cap height of the text it stands in for */
export const textHeight = css({
  height:
    'calc(var(--kit-font-line-height) - var(--kit-font-ascender) - var(--kit-font-descender))',
})
