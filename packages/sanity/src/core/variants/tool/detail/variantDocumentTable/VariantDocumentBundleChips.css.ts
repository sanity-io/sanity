import {css} from '#styled-system/css'

/**
 * A single line, so a long release name truncates with an ellipsis instead of wrapping into a tall,
 * heavy two-line filled badge that dominates the row. The ellipsis is on the badge's text, since an
 * inline-flex badge does not truncate its own content.
 */
export const releaseBadge = css({
  'maxWidth': '100%',
  'overflow': 'hidden',
  '& [data-ui="Text"]': {
    minWidth: 0,
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
  },
})

export const clipped = css({
  overflow: 'hidden',
})
