import {css} from '#styled-system/css'

/**
 * The "Releases" crumb reads as a regular-weight label rather than the button's medium weight. The
 * class repeats to win over the unlayered `@sanity/ui` button styles.
 */
export const regularWeightButton = css({
  '&&&&, &&&& *': {
    fontWeight: 400,
  },
})
