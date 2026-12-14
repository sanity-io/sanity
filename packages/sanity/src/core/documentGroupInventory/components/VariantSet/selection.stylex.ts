import {primitives, semantic} from '@repo/eval-sanity-theme/stylex/tokens.stylex.ts'
import * as stylex from '@stylexjs/stylex'

/**
 * The inventory's selection colours: a blue selection ladder on the theme's blue and grey palette
 * steps, each a `light-dark()` pair that follows the colour scheme. The selected blue names the
 * blue primitives directly, as the checked, open and header steps always have.
 */
export const selection = stylex.defineVars({
  /** The open version's row: the strong selected blue (blue-600 / blue-400). */
  openBackground: `light-dark(${primitives['--sanity-palette-blue-600']}, ${primitives['--sanity-palette-blue-400']})`,
  /** Its title: white / black on that blue. */
  openTitle: semantic['--sanity-color-solid-default-selected-fg'],
  /** Its subtitle: a blue tint of the title colour, the low-emphasis selected foreground step. */
  openSubtitle: `light-dark(${primitives['--sanity-palette-blue-100']}, ${primitives['--sanity-palette-blue-900']})`,
  /** A checked row: the pale selected blue (blue-50 / blue-950). */
  checkedBackground: `light-dark(${primitives['--sanity-palette-blue-50']}, ${primitives['--sanity-palette-blue-950']})`,
  /**
   * A checked group header: two steps stronger than its checked rows (blue-200 / blue-800), so it
   * stays visibly a header when the whole group is checked. One step (blue-100 / blue-900) measured
   * only 1.10:1 against the rows.
   */
  checkedHeaderBackground: `light-dark(${primitives['--sanity-palette-blue-200']}, ${primitives['--sanity-palette-blue-800']})`,
  /**
   * A hovered row: gray-50 in light. In dark the panel's own background is gray-950, so hover
   * would not show: dark takes the next step, gray-900.
   */
  hoverBackground: `light-dark(${primitives['--sanity-palette-gray-50']}, ${primitives['--sanity-palette-gray-900']})`,
  /**
   * A hovered group header, which is already a low band (gray-50 in light): gray-100 in light. In
   * dark that is about the header band itself, so dark takes the next step, gray-800.
   */
  headerHoverBackground: `light-dark(${primitives['--sanity-palette-gray-100']}, ${primitives['--sanity-palette-gray-800']})`,
  /** A checked box: the strong selected blue with an inverted tick, as the open row. */
  checkboxFill: `light-dark(${primitives['--sanity-palette-blue-600']}, ${primitives['--sanity-palette-blue-400']})`,
  checkboxTick: semantic['--sanity-color-solid-default-selected-fg'],
})
