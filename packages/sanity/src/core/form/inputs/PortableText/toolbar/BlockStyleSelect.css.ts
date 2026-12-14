import {css} from '#styled-system/css'

/**
 * Changes the border colour variable used by the block quote option, to make its border visible
 * when the row is highlighted or the current style.
 */
export const blockStyleItem = css({
  '&:hover [data-option="blockquote"]': {
    '--card-border-color': 'var(--card-muted-fg-color)',
  },
  '&:focus-visible [data-option="blockquote"]': {
    '--card-border-color': 'var(--card-muted-fg-color)',
  },
  '&[data-pressed] [data-option="blockquote"]': {
    '--card-border-color': 'var(--card-muted-fg-color)',
  },
})
