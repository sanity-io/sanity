import {css} from '#styled-system/css'

/**
 * Pill shell while the filters' chunk loads. Clips the skeleton to the radius.
 * Height stays auto so the border sits outside the skeleton, the same way
 * `GlobalPerspectiveButton`'s card border sits outside its 31px trigger.
 */
export const navbarFallback = css({
  overflow: 'hidden',
})

/**
 * In the navbar row, whose buttons are 25px tall. Like the classic releases pill and the loaded
 * chip, the 33px fallback overhangs them by 4px above and below, into the navbar's padding, so
 * it does not make the navbar taller. The `&&` wins over the shell's own margin.
 */
export const navbarFallbackInline = css({
  '&&': {
    marginBlock: '-4px',
  },
})

/**
 * `fullWidth`: the shell fills its parent, like a full-width `GlobalPerspectiveButton`. The nav
 * drawer stacks these shells, so they keep their full height there instead of overhanging their
 * neighbours.
 */
export const navbarFallbackFullWidth = css({
  '&&': {
    width: '100%',
  },
})

/** Width and height of the trigger inside `GlobalPerspectiveButton`. */
export const navbarFallbackSkeleton = css({
  width: '116px',
  height: '31px',
})

/** `fullWidth`: the skeleton fills the shell. */
export const navbarFallbackSkeletonFullWidth = css({
  '&&': {
    width: '100%',
  },
})
