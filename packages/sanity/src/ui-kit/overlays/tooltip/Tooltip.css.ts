import {css} from '#styled-system/css'

// A tooltip never takes the pointer: leaving its reference closes it
export const positioner = css({
  pointerEvents: 'none',
})

export const popup = css({
  maxWidth: 'var(--available-width)',
})
