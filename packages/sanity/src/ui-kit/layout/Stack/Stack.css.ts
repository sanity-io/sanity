import {css} from '#styled-system/css'

/** One column of equal width, with rows as tall as their content */
export const stack = css({
  gridTemplateColumns: 'minmax(0, 1fr)',
  gridAutoRows: 'min-content',
})
