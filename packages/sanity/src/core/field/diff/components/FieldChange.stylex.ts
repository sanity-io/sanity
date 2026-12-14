import * as stylex from '@stylexjs/stylex'

/**
 * Marks the container of a field change, whose `data-revert-all-changes-hover` attribute (set while
 * the "revert all" button is hovered) reddens the change bar of the field inside.
 */
export const fieldChangeMarker = stylex.defineMarker()
