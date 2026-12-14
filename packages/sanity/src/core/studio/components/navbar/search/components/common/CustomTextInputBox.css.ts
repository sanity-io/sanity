import {css} from '#styled-system/css'

const transparentButton = {
  '--button-enabled-bg': 'transparent',
  '--button-hovered-bg': 'transparent',
  '--button-pressed-bg': 'transparent',
  '--button-selected-bg': 'transparent',
  '--button-enabled-border': 'transparent',
  '--button-hovered-border': 'transparent',
  '--button-pressed-border': 'transparent',
  '--button-selected-border': 'transparent',
} as const

/**
 * The host of the search field: a borderless input without a focus ring of its own, whose clear
 * button has no surface. `data-background` fills the input (the fullscreen search) and
 * `data-small-clear-button` shrinks the clear button.
 */
export const customTextInputBox = css({
  'width': '100%',

  '&&& input': {
    '&:focus, &:focus-visible': {
      outline: 'none',
      boxShadow: 'none',
    },
  },

  '&&&[data-background] input': {
    backgroundColor: 'var(--card-muted-bg-color)',
  },

  '&&& [data-qa="clear-button"]': {
    ...transparentButton,
    'boxShadow': 'none',
    '&:hover': {
      opacity: 0.5,
    },
  },

  '&&&[data-small-clear-button] [data-qa="clear-button"]': {
    transform: 'scale(0.8)',
  },
})
