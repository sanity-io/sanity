import {css} from '#styled-system/css'

/** Doubled: `Text` styles its own `strong` descendants. */
export const statusText = css({
  '&& strong': {
    fontWeight: 500,
    color: 'var(--card-fg-color)',
  },
  '& time': {
    whiteSpace: 'nowrap',
  },
})
