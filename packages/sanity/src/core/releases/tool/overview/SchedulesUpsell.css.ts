import {css} from '#styled-system/css'

/** The class repeats to win over the unlayered `@sanity/ui` container width. */
export const panel = css({
  '&&': {
    width: 'auto',
    flexShrink: 0,
  },
})
