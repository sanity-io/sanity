import {css} from '#styled-system/css'

/**
 * Hides the backdrop (the semi-transparent overlay) and the dialog card of a dialog that is not on
 * top, which stays in the DOM to keep its state.
 */
export const hiddenDialog = css({
  '&&': {
    'background': 'transparent',

    '& [data-ui="DialogCard"]': {
      opacity: 0,
      pointerEvents: 'none',
      transform: 'scale(0.95)',
    },
  },
})
