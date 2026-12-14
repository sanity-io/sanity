import {css} from '#styled-system/css'

/**
 * The badge's text on one line, never broken inside a word. It is not a flex box with a gap, as the
 * v4 badge's span was: the kit trims text with pseudo-elements, which a gap would space out.
 */
export const statusBadge = css({
  '& > [data-ui="Text"]': {
    wordBreak: 'keep-all',
    whiteSpace: 'nowrap',
  },
})
