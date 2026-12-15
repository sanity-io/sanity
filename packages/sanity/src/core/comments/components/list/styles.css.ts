import {css} from '#styled-system/css'

// The base `Card` sets its own background color
export const threadCard = css({
  '&&': {
    backgroundColor: '{colors.palette.gray.50}',
    _dark: {backgroundColor: '{colors.palette.gray.900}'},
  },
  // The comments highlight hue (yellow)
  '&&[data-active="true"]': {
    backgroundColor: '{colors.palette.yellow.50}',
    _dark: {backgroundColor: '{colors.palette.yellow.900}'},
  },
})
