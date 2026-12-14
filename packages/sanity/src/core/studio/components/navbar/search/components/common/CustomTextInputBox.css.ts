import {css} from '#styled-system/css'

export const customTextInputBox = css({
  'width': '100%',

  '&& [data-qa="clear-button"]': {
    'background': 'none',
    'boxShadow': 'none',
    // Vertically centers the clear button of <TextInput>
    'display': 'flex',
    'transform': 'scale(1)',

    '&:hover': {
      opacity: 0.5,
    },
  },
})

export const transparentBackground = css({
  '& input + span': {
    backgroundColor: 'transparent',
  },
})

export const mutedBackground = css({
  '& input + span': {
    backgroundColor: '{colors.surface.default.bg}',
  },
})

export const smallClearButton = css({
  '&& [data-qa="clear-button"]': {
    transform: 'scale(0.8)',
  },
})
