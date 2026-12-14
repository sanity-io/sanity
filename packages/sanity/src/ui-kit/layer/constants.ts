/**
 * The z-index offsets of the overlay layers. They mirror the theme's `zIndex.dialog`,
 * `zIndex.popover` and `zIndex.tooltip` tokens (`__tests__/layerOffsets.test.ts` fails when they
 * drift): a layer's z-index is the sum of its ancestors' offsets, computed in JS by
 * `LayerProvider`, so the numbers cannot be read from the tokens' CSS variables.
 *
 * @internal
 */
export const LAYER_Z_OFFSET = {
  dialog: 600,
  popover: 400,
  tooltip: 200,
} as const

/**
 * The theme's `media` breakpoints (`sizes.media.*`), in pixels. A layer's responsive `zOffset`
 * picks the entry for the number of breakpoints the viewport has reached.
 *
 * @internal
 */
export const LAYER_MEDIA = [360, 600, 900, 1200, 1800, 2400] as const
