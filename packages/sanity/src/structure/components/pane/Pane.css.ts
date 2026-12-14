import {css} from '#styled-system/css'

/** A pane: it draws the border to its right without taking up space. */
export const paneRoot = css({
  '&&': {
    outline: 'none',
    boxShadow: '1px 0 0 var(--card-border-color)',
    backgroundColor: 'var(--card-bg-color)',
    color: 'var(--card-fg-color)',
  },
})
