import {css} from '#styled-system/css'

/**
 * The title scales with the width of the container it sits in, not the viewport, so it also
 * shrinks in a narrow pane on a wide screen.
 */
export const titleContainer = css({
  'containerType': 'inline-size',

  '& [data-heading]': {
    font: 'var(--sui-heading-4)',
    fontWeight: 'var(--sui-bold)',
    overflowWrap: 'break-word',
    textWrap: 'pretty',
  },

  '@container (max-width: 560px)': {
    '& [data-heading]': {
      font: 'var(--sui-heading-3)',
      fontWeight: 'var(--sui-bold)',
    },
  },

  '@container (max-width: 420px)': {
    '& [data-heading]': {
      font: 'var(--sui-heading-2)',
      fontWeight: 'var(--sui-bold)',
    },
  },
})
