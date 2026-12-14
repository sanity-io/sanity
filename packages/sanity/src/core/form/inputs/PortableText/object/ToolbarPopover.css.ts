import {css} from '#styled-system/css'

/**
 * The floating toolbars over an annotation or an inline object take the opposite colour scheme of
 * the studio, so they stand out from the text they point at. The studio's colours resolve with
 * `light-dark()`, so setting the scheme on the popover is enough.
 */
export const lightPopover = css({
  colorScheme: 'light',
})

export const darkPopover = css({
  colorScheme: 'dark',
})

/**
 * An invisible box over the caret that a popover anchors to. Its box is set through
 * `--pt-cursor-top`, `--pt-cursor-left`, `--pt-cursor-width` and `--pt-cursor-height`.
 */
export const cursorAnchor = css({
  position: 'fixed',
  top: 'var(--pt-cursor-top)',
  left: 'var(--pt-cursor-left)',
  width: 'var(--pt-cursor-width)',
  height: 'var(--pt-cursor-height)',
  pointerEvents: 'none',
})
