import {css} from '#styled-system/css'

export const commentListItemRoot = css({
  '& [data-ui="CommentsListItem"]': {
    paddingRight: '{spacing.2}',
  },

  // Increase the padding when the comment input is focused
  '& [data-ui="CommentInputEditableWrap"]:focus-within': {
    paddingBottom: '{spacing.2}',
  },
})
