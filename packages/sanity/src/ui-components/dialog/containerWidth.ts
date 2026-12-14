/**
 * A width as `@sanity/ui` 4 took it on a dialog or popover: an index into its container widths,
 * `'auto'`, or one of those per breakpoint.
 *
 * @internal
 */
export type ContainerWidth = number | 'auto' | (number | 'auto')[]

/** @internal */
export type ContainerSize = 0 | 1 | 2 | 3 | 4 | 5

/** The container widths of the studio theme, in pixels, by index. */
const CONTAINER_WIDTHS = [320, 640, 960, 1280, 1600, 1920] as const

const WIDEST: ContainerSize = 5

function toSize(width: number | 'auto'): ContainerSize {
  if (width === 'auto') return WIDEST
  return Math.min(Math.max(Math.round(width), 0), WIDEST) as ContainerSize
}

/**
 * Maps a v4 container width to the `size` of `@sanity/ui` 5's `Dialog`. `'auto'`, which sized the
 * dialog to its content, becomes the widest size; the viewport still caps it.
 *
 * @internal
 */
export function toDialogSize(width: ContainerWidth): ContainerSize | ContainerSize[] {
  return Array.isArray(width) ? width.map(toSize) : toSize(width)
}

/**
 * Maps a v4 container width to a pixel width. A responsive width takes its widest breakpoint, and
 * `'auto'` is no width at all.
 *
 * @internal
 */
export function toContainerPixels(width: ContainerWidth | undefined): number | undefined {
  const last = Array.isArray(width) ? width[width.length - 1] : width
  if (last === undefined || last === 'auto') return undefined
  return CONTAINER_WIDTHS[toSize(last)]
}
