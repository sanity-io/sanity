/** A rectangle in CSS pixels of the screenshot (device scale factor 1): x, y, width, height. */
export type Rect = [number, number, number, number]

/**
 * One byte per pixel, non-zero where a text box of either page covers the pixel. The boxes are
 * grown by `pad` pixels so anti-aliased glyph edges and descenders are masked too.
 */
export function rectsToMask(rects: Rect[], width: number, height: number, pad = 2): Uint8Array {
  const mask = new Uint8Array(width * height)
  for (const [x, y, w, h] of rects) {
    if (!(w > 0 && h > 0)) continue
    const x0 = Math.max(0, Math.floor(x - pad))
    const y0 = Math.max(0, Math.floor(y - pad))
    const x1 = Math.min(width, Math.ceil(x + w + pad))
    const y1 = Math.min(height, Math.ceil(y + h + pad))
    for (let row = y0; row < y1; row++) mask.fill(1, row * width + x0, row * width + x1)
  }
  return mask
}

export function maskedFraction(mask: Uint8Array): number {
  if (mask.length === 0) return 0
  let count = 0
  for (const value of mask) if (value) count += 1
  return count / mask.length
}

/** Paints masked pixels of an RGBA buffer with one flat colour, in place. */
export function paintMask(
  rgba: Uint8Array | Uint8ClampedArray,
  mask: Uint8Array,
  color: [number, number, number] = [128, 128, 128],
): void {
  for (let i = 0; i < mask.length; i++) {
    if (!mask[i]) continue
    const offset = i * 4
    rgba[offset] = color[0]
    rgba[offset + 1] = color[1]
    rgba[offset + 2] = color[2]
    rgba[offset + 3] = 255
  }
}
