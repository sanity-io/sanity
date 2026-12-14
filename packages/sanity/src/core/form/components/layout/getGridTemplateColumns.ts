/**
 * Maps schema `options.columns` onto the `grid-template-columns` of a grid. An array has one entry
 * per breakpoint: the first applies from the smallest viewport, each following one from the next
 * theme breakpoint up.
 *
 * @internal
 */
export function getGridTemplateColumns(columns: number | number[]): string | string[] {
  if (Array.isArray(columns)) {
    return columns.map((n) => `repeat(${n}, minmax(0, 1fr))`)
  }
  return `repeat(${columns}, minmax(0, 1fr))`
}
