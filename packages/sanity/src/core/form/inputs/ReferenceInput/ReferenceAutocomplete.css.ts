import {css} from '#styled-system/css'

export const autocompletePopover = css({
  '& > div': {
    overflow: 'auto',
    WebkitOverflowScrolling: 'touch',
  },
})

export const noResultsText = css({
  '&&': {
    wordBreak: 'break-word',
  },
})
