import {css} from '#styled-system/css'

/**
 * For the scroll container of a menu list.
 *
 * The list grows to 400px and then scrolls. Rows are 33.5px with 4px between them and the list
 * keeps 4px at each end, so 400px ends roughly half way through the 11th row: the cut row shows
 * there is more. A popover with `constrainSize` caps the menu to the room it has, and the list
 * shrinks with it, since it sits in a flex column with `min-height: 0`.
 */
export const menuOverflowScroller = css({
  maxHeight: '400px',
})
