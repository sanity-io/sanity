/**
 * The inventory's selection colours: a blue selection ladder on the theme's palette. Each value is a
 * Panda token reference inside a `light-dark()` pair, which resolves from the colour scheme, so
 * only `.css.ts` modules can use them. Nothing here is picked by hand: each value is a palette step.
 * The selected blue names the blue palette directly, not the theme's accent.
 *
 * @internal
 */
export const SELECTION = {
  /** The open version's row: the strong selected blue (blue-600 / blue-400). */
  openBackground: 'light-dark({colors.palette.blue.600}, {colors.palette.blue.400})',
  /** Its title: white / black on that blue. */
  openTitle: 'light-dark({colors.palette.white}, {colors.palette.black})',
  /** Its subtitle: a blue tint of the title colour, the low-emphasis selected foreground step. */
  openSubtitle: 'light-dark({colors.palette.blue.100}, {colors.palette.blue.900})',
  /** A checked row: the pale selected blue (blue-50 / blue-950). */
  checkedBackground: 'light-dark({colors.palette.blue.50}, {colors.palette.blue.950})',
  /**
   * A checked group header: two steps stronger than its checked rows (blue-200 / blue-800), so it
   * stays visibly a header when the whole group is checked. One step (blue-100 / blue-900) measured
   * only 1.10:1 against the rows.
   */
  checkedHeaderBackground: 'light-dark({colors.palette.blue.200}, {colors.palette.blue.800})',
  /**
   * A hovered row: `--background-low` (gray-50) in light. In dark that token is gray-950, the
   * panel's own background, so hover would not show: dark takes the next step, gray-900.
   */
  hoverBackground: 'light-dark({colors.palette.gray.50}, {colors.palette.gray.900})',
  /**
   * A hovered group header, which is already a low band (gray-50 in light): `--background-high`
   * (gray-100) in light. In dark that token is gray-900, about the header band itself, so dark takes
   * the next step, gray-800.
   */
  headerHoverBackground: 'light-dark({colors.palette.gray.100}, {colors.palette.gray.800})',
  /** A checked box: the strong selected blue with an inverted tick, as the open row. */
  checkboxFill: 'light-dark({colors.palette.blue.600}, {colors.palette.blue.400})',
  checkboxTick: 'light-dark({colors.palette.white}, {colors.palette.black})',
} as const
