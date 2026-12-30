import {css} from '#styled-system/css'

export const details = css({
  margin: 0,
})

/** Shows line breaks, and wraps a long value instead of cutting it off. */
export const detailValue = css({
  margin: 0,
  whiteSpace: 'pre-wrap',
  overflowWrap: 'anywhere',
})
