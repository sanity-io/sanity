import {css} from '#styled-system/css'

/** Style the deleted and inserted segments of a string diff below this class */
export const stringDiffContainer = css({
  '& del[data-diff-segment]': {
    'opacity': 0.5,
    'textDecoration': 'line-through',

    '&::before': {
      textDecoration: 'line-through',
      content: 'attr(data-text)',
    },
  },

  '& ins[data-diff-segment]': {
    textDecoration: 'none',
  },
})
