import {css} from '#styled-system/css'

export const circularProgress = css({
  transform: 'rotate(-90deg)',
})

export const backgroundCircle = css({
  fill: 'none',
  stroke: 'light-dark(var(--sanity-palette-gray-100), var(--sanity-palette-gray-900))',
})

export const progressCircle = css({
  fill: 'none',
  stroke: 'light-dark(var(--sanity-palette-blue-500), var(--sanity-palette-blue-400))',
  transition: 'stroke-dashoffset 75ms',
})
