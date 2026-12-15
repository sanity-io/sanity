import {css} from '#styled-system/css'

export const structurePaneLayout = css({
  // Doubled class: `Box` sets `min-width: 0` and `min-height: 0` on itself
  '&&': {
    minHeight: '100%',
    minWidth: '320px',
  },
})
