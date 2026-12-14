import {css} from '#styled-system/css'

/** Overrides the container's own width */
export const panel = css({
  '&&': {
    width: 'auto',
    flexShrink: 0,
  },
})
