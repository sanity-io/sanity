import {css} from '#styled-system/css'

const STROKE_WIDTH = 0.5

export const bar = css({
  height: `${STROKE_WIDTH}rem`,
  background: 'light-dark(var(--sanity-palette-blue-500), var(--sanity-palette-blue-400))',
  transition: 'transform 75ms',
})
