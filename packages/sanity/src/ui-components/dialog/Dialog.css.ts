import {css} from '#styled-system/css'

/**
 * The studio's dialog frame on top of `@sanity/ui` 5's: edge to edge, so the header row and the
 * footer pad themselves and the footer runs the full width. These rules are not in a cascade
 * layer, so they win over the layered `@sanity/ui` ones.
 */
export const dialog = css({
  'padding': 0,
  'gap': 0,
  'overflow': 'hidden',
  'backgroundColor': 'var(--card-bg-color)',
  'color': 'var(--card-fg-color)',
  // The header row: the title, and the close button
  '& > :first-child': {
    paddingBlock: 'var(--sui-space-2)',
    paddingInlineStart: 'var(--sui-space-4)',
    paddingInlineEnd: 'var(--sui-space-2)',
  },
})

/** `__unstable_hideCloseButton`: `@sanity/ui` 5's dialog always draws the close button. */
export const hideCloseButton = css({
  '& > :first-child > button': {display: 'none'},
})

/** A dialog body that is not edge to edge pads itself, and scrolls inside the frame. */
export const dialogContent = css({
  minHeight: 0,
})

export const dialogFooter = css({
  borderTop: '1px solid var(--card-border-color)',
})
