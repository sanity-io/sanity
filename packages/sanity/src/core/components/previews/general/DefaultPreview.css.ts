import {css} from '#styled-system/css'

/** The height of the default media (33px), added to the padding like `content-box` always did. */
export const defaultRoot = css({
  '&&': {
    boxSizing: 'content-box',
    height: '2.0625rem',
  },
})
