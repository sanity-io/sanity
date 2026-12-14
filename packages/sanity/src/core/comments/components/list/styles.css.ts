import {css} from '#styled-system/css'

// The base `Card` sets its own background color
export const threadCard = css({
  '&&': {
    backgroundColor: '{colors.palette.gray.50}',
    _dark: {backgroundColor: '{colors.palette.gray.900}'},
  },
  // Mirrors `COMMENTS_HIGHLIGHT_HUE_KEY` ('yellow')
  '&&[data-active="true"]': {
    backgroundColor: '{colors.palette.yellow.50}',
    _dark: {backgroundColor: '{colors.palette.yellow.900}'},
  },
})
