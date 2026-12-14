/**
 * Maps schema `options.columns` onto kit Grid `gridTemplateColumns`.
 *
 * @internal
 */
export function getGridTemplateColumns(columns: number | number[]): string | string[] {
  if (Array.isArray(columns)) {
    return columns.map((n) => `repeat(${n}, minmax(0, 1fr))`)
  }
  return `repeat(${columns}, minmax(0, 1fr))`
}
