import {css} from '#styled-system/css'

// The kit `Text` sets its own `color` with one class, so a class and an attribute beat it. `:where()`
// keeps the `:not()` from adding to that, so that a call site's single `&&` override wins
export const textWithTone = css({
  '&:where(:not([data-muted]))': {
    '&[data-tone="default"]': {
      color: 'var(--card-badge-default-fg-color)',
    },
    '&[data-tone="primary"]': {
      color: 'var(--card-badge-primary-fg-color)',
    },
    '&[data-tone="positive"]': {
      color: 'var(--card-badge-positive-fg-color)',
    },
    '&[data-tone="caution"]': {
      color: 'var(--card-badge-caution-fg-color)',
    },
    '&[data-tone="critical"]': {
      color: 'var(--card-badge-critical-fg-color)',
    },
  },

  '&[data-dimmed]': {
    opacity: 0.3,
  },
})
