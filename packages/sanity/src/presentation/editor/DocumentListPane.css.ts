import {css} from '#styled-system/css'

export const rootLayout = css({
  height: '100%',
})

export const root = css({
  // The pane sets its own widths inline
  '& > div': {
    maxWidth: 'none !important',
  },
})

export const wrappedCode = css({
  whiteSpace: 'pre-wrap',
})
