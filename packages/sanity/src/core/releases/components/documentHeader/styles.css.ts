import {css} from '#styled-system/css'

export const chipButtonContainer = css({
  '--border-color': 'var(--card-border-color)',
  'display': 'inline-flex',
})

/** Doubled to beat the button's own `transition` and its rest-state border colour. */
export const chipButton = css({
  'flex': 'none',
  'cursor': 'pointer',
  '&&': {
    '--card-border-color': 'var(--border-color)',
    'transition': 'none',
  },
})
