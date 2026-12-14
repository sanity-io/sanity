import * as stylex from '@stylexjs/stylex'

/** The colour at the end of the list's fade mask, registered so the scroll animation can tween it. */
export const mask = stylex.defineVars({
  endColor: stylex.types.color('#000'),
})
