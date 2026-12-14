import * as stylex from '@stylexjs/stylex'

/**
 * Extends the clickable area of a control with a pseudo-element.
 * The hit area grows without changing the visual size.
 */
export const oversizedButtonStyles = stylex.create({
  root: {
    '::before': {
      borderRadius: '9999px',
      content: '""',
      display: 'block',
      inset: -4,
      position: 'absolute',
    },
    'cursor': 'default',
    'position': 'relative',
    'zIndex': {'default': null, ':hover': 2},
  },
})
