import {css} from '#styled-system/css'

/**
 * Tints the text with the badge foreground of its tone, through the custom property `@sanity/ui`
 * 5's `Text` reads its colour from. A muted text keeps the muted colour of `Text`.
 */
export const textWithTone = css({
  '&:not([data-muted])': {
    '&[data-tone="default"]': {'--sui-text-color': 'var(--card-badge-default-fg-color)'},
    '&[data-tone="primary"]': {'--sui-text-color': 'var(--card-badge-primary-fg-color)'},
    '&[data-tone="positive"]': {'--sui-text-color': 'var(--card-badge-positive-fg-color)'},
    '&[data-tone="caution"]': {'--sui-text-color': 'var(--card-badge-caution-fg-color)'},
    '&[data-tone="critical"]': {'--sui-text-color': 'var(--card-badge-critical-fg-color)'},
  },
  '&[data-dimmed]': {
    opacity: 0.3,
  },
})
