import * as stylex from '@stylexjs/stylex'

/**
 * Extends the clickable area of a control with a pseudo-element.
 * The hit area grows without changing the visual size.
 */
export const oversizedButtonStyles = stylex.create({
  oversized: {
    'position': 'relative',
    'cursor': 'default',
    '::before': {
      content: '""',
      position: 'absolute',
      display: 'block',
      inset: -4,
      borderRadius: 9999,
    },
  },
})
