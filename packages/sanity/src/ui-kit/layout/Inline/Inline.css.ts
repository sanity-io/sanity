import {css} from '#styled-system/css'

/** The children are blocks in a line box that has no height of its own, and sit in a row */
export const inline = css({
  'lineHeight': '0',
  '& > div': {display: 'inline-block', verticalAlign: 'middle'},
})
