import {css} from '#styled-system/css'

export const chipContainer = css({
  display: 'inline-flex',
})

// Unlayered `@sanity/ui` component styles set the button's padding and gap, so the class repeats.
export const chip = css({
  '&&&': {
    flex: 'none',
    transition: 'none',
    cursor: 'pointer',
    columnGap: 'var(--sui-space-2)',
    paddingRight: 'var(--sui-space-3)',
  },
})
