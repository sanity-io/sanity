import {css} from '#styled-system/css'

/**
 * Keeps a non-top dialog in the DOM, with its state, but hides the dialog card and the
 * backdrop. The class doubles up to win over `@sanity/ui`'s dialog rules.
 */
export const hiddenDialog = css({
  '&&': {
    opacity: 0,
    pointerEvents: 'none',
    transform: 'scale(0.95)',
  },
  '&&::backdrop': {
    backgroundColor: 'transparent',
  },
})
