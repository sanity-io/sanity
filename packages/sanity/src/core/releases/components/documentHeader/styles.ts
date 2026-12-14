import * as stylex from '@stylexjs/stylex'

export const chipStyles = stylex.create({
  container: {
    'display': 'inline-flex',
    '--border-color': 'var(--card-border-color)',
  },
  button: {
    'flexGrow': 0,
    'flexShrink': 0,
    'flexBasis': 'auto',
    'transitionProperty': 'none',
    'cursor': 'pointer',
    // Pins the border to the colour the chip strip's card has, whatever the button's state
    '--card-border-color': 'var(--border-color)',
  },
})
