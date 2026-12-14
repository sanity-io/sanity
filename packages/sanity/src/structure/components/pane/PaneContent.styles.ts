import * as stylex from '@stylexjs/stylex'

export const paneContentStyles = stylex.create({
  root: {
    // A flex item in a pane may shrink below its content: the document pane's scroller needs it
    minHeight: 0,
    position: 'relative',
    outline: 'none',
  },
})
