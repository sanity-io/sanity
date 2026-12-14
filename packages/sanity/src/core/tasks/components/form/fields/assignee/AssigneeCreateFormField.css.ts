import {css} from '#styled-system/css'

export const focusableCard = css({
  '&&': {
    'borderColor': 'var(--card-border-color)',
    '--card-muted-fg-color': 'var(--sanity-color-input-default-enabled-placeholder)',
    '--sui-text-color-muted': 'var(--sanity-color-input-default-enabled-placeholder)',
  },
  '&&:focus-within': {
    borderColor: 'var(--card-focus-ring-color)',
  },
  '&&[data-as="button"][data-selected] [data-ui="Text"]': {
    '--sui-text-color-muted': 'light-dark(var(--sui-blue-200), var(--sui-blue-800))',
    '--sui-text-color': 'light-dark(var(--sui-white), var(--sui-black))',
  },
})
