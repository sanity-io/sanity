/**
 * Numeric mirrors of the theme scales that JavaScript needs (`window.matchMedia` queries, scroll
 * maths). They equal `media.*` and `space.*` in `@repo/eval-sanity-theme/generated/resolved.json`;
 * `utils/__tests__/scales.test.ts` fails when they drift. Styles never read these: they use the
 * Panda tokens.
 */

/** The theme's `media` breakpoints in px: `min-width` of breakpoint `n + 1`. */
export const MEDIA = [360, 600, 900, 1200, 1800, 2400] as const

/** The theme's `space` scale in px, indexed by the 0-9 space step. */
export const SPACE = [0, 4, 8, 12, 20, 32, 52, 84, 136, 220] as const
