import * as stylex from '@stylexjs/stylex'

/**
 * Marks the `ChangeBarWrapper`. The change bar's marker and button take their state from the
 * data attributes it renders (`data-changed`, `data-disabled`, `data-focused`), so a
 * `data-focused` on some other ancestor cannot match.
 */
export const changeBarWrapperMarker = stylex.defineMarker()
