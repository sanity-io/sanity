import {css} from '#styled-system/css'

/** Set inline by `DescriptionInput` from the scroll height of the text box, in pixels */
export const MIN_HEIGHT_VAR = '--description-input-min-height'

// The comment input's own rules for these elements are up to four classes and attributes deep, so
// the rules go through its root's id (`#comment-input-root`) instead of an `!important`, which the
// bundle does not keep.
export const descriptionInputRoot = css({
  // select CommentInputEditableWrap and change the padding
  '& [data-ui="CommentInputEditableWrap"]': {
    overflow: 'hidden',
    padding: '{spacing.3} {spacing.2}',
  },

  '& #comment-input-root [data-ui="CommentInputEditableWrap"]': {
    minHeight: 'max(calc(var(--description-input-min-height) + {spacing.3}), 200px)',
  },

  '&[data-mode="edit"]': {
    '& [data-ui="CommentInputEditableWrap"]': {
      padding: '{spacing.1} 0px',
    },

    '& #comment-input-root [data-ui="CommentInputEditableWrap"]': {
      minHeight: 'max(calc(var(--description-input-min-height) + {spacing.1}), 120px)',
    },

    '& #comment-input-root': {
      boxShadow: 'none',
    },
  },

  '& #comment-input-root [data-ui="CommentInputActions"]': {
    display: 'none',
  },
})
