import {css} from '#styled-system/css'

/** Set inline by `DescriptionInput` from the scroll height of the text box, in pixels */
export const MIN_HEIGHT_VAR = '--description-input-min-height'

// The `!important`s are carried over from the original rules: they beat the comment input's own
// rules for the same elements.
export const descriptionInputRoot = css({
  // select CommentInputEditableWrap and change the padding
  '& [data-ui="CommentInputEditableWrap"]': {
    overflow: 'hidden',
    padding: '{spacing.3} {spacing.2}',
    minHeight: 'max(calc(var(--description-input-min-height) + {spacing.3}), 200px) !important',
  },

  '&[data-mode="edit"]': {
    '& [data-ui="CommentInputEditableWrap"]': {
      padding: '{spacing.1} 0px',
      minHeight: 'max(calc(var(--description-input-min-height) + {spacing.1}), 120px) !important',
    },

    '& #comment-input-root': {
      boxShadow: 'none',
    },
  },

  '& [data-ui="CommentInputActions"]': {
    display: 'none !important',
  },
})
