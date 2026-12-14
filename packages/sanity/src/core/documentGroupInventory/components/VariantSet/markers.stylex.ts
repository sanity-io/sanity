import * as stylex from '@stylexjs/stylex'

/** A row or a set's header: its cells style themselves on the row's hover, focus and state. */
export const rowMarker = stylex.defineMarker()

/** A selection checkbox's input: the row it is in styles itself when the box is checked. */
export const checkMarker = stylex.defineMarker()

/**
 * A row's invisible primary action, or a header's invisible toggle: the row draws the focus ring,
 * since the action is the row's tab stop.
 */
export const actionMarker = stylex.defineMarker()

/** The inventory's scrolling body: the checkboxes show once any version is checked. */
export const bodyMarker = stylex.defineMarker()

/** A set that holds only the ghost row of a draft not created yet. */
export const ghostMarker = stylex.defineMarker()
