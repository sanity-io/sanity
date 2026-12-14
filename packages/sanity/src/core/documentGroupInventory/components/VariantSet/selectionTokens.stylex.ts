import * as stylex from '@stylexjs/stylex'

/**
 * The inventory's selection colours: a blue selection ladder on the theme palette. Each value is a
 * palette step, and each `light-dark()` pair resolves from the colour scheme. The selected blue
 * names the blue palette directly, since the semantic selected tokens are not blue.
 *
 * @internal
 */
export const SELECTION = stylex.defineVars({
  /** The open version's row: the strong selected blue (blue-600 / blue-400). */
  openBackground: 'light-dark(var(--sanity-palette-blue-600), var(--sanity-palette-blue-400))',
  /** Its title: white / black on that blue. */
  openTitle: 'light-dark(var(--sanity-palette-white), var(--sanity-palette-black))',
  /** Its subtitle: a blue tint of the title colour, the low-emphasis selected foreground step. */
  openSubtitle: 'light-dark(var(--sanity-palette-blue-100), var(--sanity-palette-blue-900))',
  /** A checked row: the pale selected blue (blue-50 / blue-950). */
  checkedBackground: 'light-dark(var(--sanity-palette-blue-50), var(--sanity-palette-blue-950))',
  /**
   * A checked group header: two steps stronger than its checked rows (blue-200 / blue-800), so it
   * stays visibly a header when the whole group is checked. One step (blue-100 / blue-900) measured
   * only 1.10:1 against the rows.
   */
  checkedHeaderBackground:
    'light-dark(var(--sanity-palette-blue-200), var(--sanity-palette-blue-800))',
  /**
   * A hovered row (gray-50 in light). In dark the panel's own background is gray-950, so hover
   * takes gray-900.
   */
  hoverBackground: 'light-dark(var(--sanity-palette-gray-50), var(--sanity-palette-gray-900))',
  /**
   * A hovered group header, which is already a low band (gray-50 in light): gray-100 in light, and
   * gray-800 in dark.
   */
  headerHoverBackground:
    'light-dark(var(--sanity-palette-gray-100), var(--sanity-palette-gray-800))',
  /** A checked box: the strong selected blue with an inverted tick, as the open row. */
  checkboxFill: 'light-dark(var(--sanity-palette-blue-600), var(--sanity-palette-blue-400))',
  checkboxTick: 'light-dark(var(--sanity-palette-white), var(--sanity-palette-black))',
})
