import {css} from '#styled-system/css'

/** The height of the compact media (25px), added to the padding like `content-box` always did. */
export const compactRoot = css({
  '&&': {
    boxSizing: 'content-box',
    height: '1.5625rem',
  },
})
