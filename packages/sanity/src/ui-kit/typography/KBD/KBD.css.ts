import {css} from '#styled-system/css'

/** The colors come from the `--card-kbd-*` variables, which replace the Card's own for the key. */
export const kbd = css({
  '--card-bg-color': 'var(--card-kbd-bg-color)',
  '--card-border-color': 'var(--card-kbd-border-color)',
  '--card-fg-color': 'var(--card-kbd-fg-color)',
  'background': 'var(--card-bg-color)',
  'boxShadow': 'inset 0 0 0 {sizes.size.border-width} var(--card-border-color)',
  'boxSizing': 'border-box',
  'display': 'inline-block',
  'font': 'inherit',
  'verticalAlign': 'top',
})

/** Plays the part of v4's padded `Box` around the label */
export const padded = css({
  display: 'block',
})

export const label = css({
  display: 'block',
})
