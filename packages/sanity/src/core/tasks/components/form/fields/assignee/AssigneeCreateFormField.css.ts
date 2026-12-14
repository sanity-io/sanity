import {css} from '#styled-system/css'

// A selected card (the menu is open) sets the muted color that reads on its painted background
export const focusableCard = css({
  '&[data-as="button"]': {
    'border': '1px solid var(--card-border-color)',

    '&:focus-within': {
      border: '1px solid var(--card-focus-ring-color)',
    },
  },

  '&[data-as="button"]:not([data-selected])': {
    '--card-muted-fg-color': '{colors.input.default.enabled.placeholder}',
  },
})
