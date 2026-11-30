import {css} from '#styled-system/css'

/**
 * For the scroll container of a menu list, with `useMenuOverflow`. The scroller owns the rows'
 * side padding (`--space-1`, the menu's own inset), so callers give its content no horizontal
 * padding of their own.
 *
 * While the list overflows, the studio's standard scrollbar takes a track on the right
 * (transparent, with a thin thumb). With the right padding kept, that would read as track plus
 * padding against the padding alone on the left. So the right padding drops while the list
 * overflows: the rows end at the track and the thumb is the visible right edge. No width is
 * hard-coded: the track keeps whatever size `GlobalStyle` gives it.
 *
 * The track only takes space where `::-webkit-scrollbar` styling applies. Elsewhere (Firefox, or an
 * overlay scrollbar) nothing replaces the dropped padding, so it drops only under
 * `@supports selector(::-webkit-scrollbar)`.
 */
export const menuOverflowScroller = css({
  'overflowX': 'hidden',
  '& > *': {paddingInline: 'var(--space-1)'},
  '@supports selector(::-webkit-scrollbar)': {
    '&[data-overflowing] > *': {paddingInlineEnd: 0},
  },
})
