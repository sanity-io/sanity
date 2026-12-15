import {css} from '#styled-system/css'

export const container = css({
  '&&': {
    width: 'auto',
    // container[0]
    minWidth: '{sizes.container.0}',
    minHeight: 0,
  },
})
