import {css} from '#styled-system/css'

/** The container sizes itself to its content, and is never narrower than 20rem (v4's smallest container). */
export const container = css({
  '&&': {
    width: 'auto',
    minWidth: '20rem',
    minHeight: 0,
  },
})
