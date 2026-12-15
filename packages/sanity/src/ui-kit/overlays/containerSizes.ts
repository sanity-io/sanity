/**
 * The theme's `container` widths (`sizes.container.*`), in pixels: the scale of the `width` of a
 * popover and a dialog (`__tests__/themeMirrors.test.ts` fails when they drift from the tokens).
 * The widths are applied through inline custom properties, so the numbers must exist in JS.
 */
export const CONTAINER_SIZES = [320, 640, 960, 1280, 1600, 1920] as const

/**
 * Container scale indexes to pixel values. `auto` is what an `'auto'` entry becomes: `null`
 * leaves the breakpoint to the one before it, `'none'` removes a maximum width.
 */
export function containerWidthToPx(
  widths: readonly (number | 'auto' | null | undefined)[],
  auto: 'none' | null,
): (string | number | null)[] | undefined {
  if (widths.length === 0) return undefined
  return widths.map((width) => {
    if (width === null || width === undefined) return null
    if (width === 'auto') return auto
    return CONTAINER_SIZES[width] ?? null
  })
}
