import {css} from '#styled-system/css'

/** Set inline by `DescriptionInput` to the scroll height of the text box. */
export const textBoxHeightVar = '--task-description-text-box-height'

export const descriptionInputRoot = css({
  '--task-description-padding-y': 'var(--sui-space-3)',
  '--task-description-padding-x': 'var(--sui-space-2)',
  '--task-description-min-height': '200px',
  '&[data-mode="edit"]': {
    '--task-description-padding-y': 'var(--sui-space-1)',
    '--task-description-padding-x': '0px',
    '--task-description-min-height': '120px',
  },
  // select CommentInputEditableWrap and change the padding
  '& [data-ui="CommentInputEditableWrap"]': {
    overflow: 'hidden',
    padding: 'var(--task-description-padding-y) var(--task-description-padding-x)',
    minHeight: `max(calc(var(${textBoxHeightVar}) + var(--task-description-padding-y)), var(--task-description-min-height)) !important`,
  },
  '&[data-mode="edit"] #comment-input-root': {
    boxShadow: 'none',
  },
  '& [data-ui="CommentInputActions"]': {
    display: 'none !important',
  },
})
