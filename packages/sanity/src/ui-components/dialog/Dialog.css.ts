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
  // A nested dialog renders inside the DOM of the dialog it opened from, which may be hidden with
  // `pointer-events: none`; the top layer shows it, but the property would still be inherited
  'pointerEvents': 'auto',
  // The header row: the title, and the close button
  '& > :first-child': {
    paddingBlock: 'var(--sui-space-2)',
    paddingInlineStart: 'var(--sui-space-4)',
    paddingInlineEnd: 'var(--sui-space-2)',
  },
})

/** `@sanity/ui` 5's dialog always draws its own close button, which the wrapper replaces. */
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

/**
 * The dialog's own close button, in the corner of the header row. `@sanity/ui` 5's close button
 * closes the native dialog before the owner has a say, so it is hidden.
 */
/** Doubled to win over the `sui-position-relative` utility class ui5's `IconButton` carries */
export const closeButton = css({
  '&&': {
    position: 'absolute',
    insetBlockStart: 'var(--sui-space-2)',
    insetInlineEnd: 'var(--sui-space-2)',
    zIndex: 1,
  },
})

/** Where the popovers, menus and pickers below the dialog render, inside the modal dialog. */
export const portalTarget = css({
  position: 'relative',
  height: 0,
  flexShrink: 0,
})

/** Covers the dialog's box without taking part in layout or pointer events (see `Dialog.tsx`). */
export const dialogCardMarker = css({
  position: 'absolute',
  inset: '0',
  pointerEvents: 'none',
})
