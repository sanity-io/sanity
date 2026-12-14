import {css} from '#styled-system/css'

/**
 * Keeps a non-top dialog in the DOM, with its state, but hides the dialog card and the
 * backdrop. The class triples up to win over `@sanity/ui`'s `.sui-Dialog[open]` (two classes' worth).
 */
export const hiddenDialog = css({
  '&&&': {
    opacity: 0,
    pointerEvents: 'none',
    scale: '0.95',
  },
  '&&&::backdrop': {
    backgroundColor: 'transparent',
  },
})
