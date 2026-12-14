import {css} from '#styled-system/css'

export const sizeDiff = css({
  '--size-diff-positive': '{colors.solid.positive.enabled.bg}',
  '--size-diff-negative': '{colors.solid.critical.enabled.bg}',

  '&&:not([hidden])': {
    display: 'inline-block',
  },

  '& [data-number="positive"]': {
    color: 'var(--size-diff-positive)',
  },

  '& [data-number="negative"]': {
    color: 'var(--size-diff-negative)',
  },
})
