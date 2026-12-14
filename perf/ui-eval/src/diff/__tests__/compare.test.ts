import {describe, expect, test} from 'vitest'

import {compareImages, decodePng, encodePng, type RgbaImage} from '../compare'
import {maskedFraction, type Rect, rectsToMask} from '../mask'

function solid(width: number, height: number, rgb: [number, number, number]): RgbaImage {
  const data = new Uint8Array(width * height * 4)
  for (let i = 0; i < width * height; i++) data.set([...rgb, 255], i * 4)
  return {width, height, data}
}

/** Draws a filled rectangle, standing in for a run of glyphs. */
function drawRect(image: RgbaImage, [x, y, w, h]: Rect, rgb: [number, number, number]) {
  for (let row = y; row < y + h; row++) {
    for (let col = x; col < x + w; col++)
      image.data.set([...rgb, 255], (row * image.width + col) * 4)
  }
}

describe('rectsToMask', () => {
  test('marks the padded union of the rectangles, clipped to the image', () => {
    const mask = rectsToMask(
      [
        [2, 2, 2, 2],
        [3, 3, 2, 2],
        [-5, -5, 3, 3],
      ],
      10,
      10,
      0,
    )
    const on = (x: number, y: number) => mask[y * 10 + x]
    expect(on(2, 2)).toBe(1)
    expect(on(4, 4)).toBe(1)
    expect(on(5, 5)).toBe(0)
    expect(on(0, 0)).toBe(0)
    // 2×2 + 2×2 − 1 overlap
    expect(maskedFraction(mask)).toBeCloseTo(7 / 100)
  })

  test('padding grows each rectangle', () => {
    const mask = rectsToMask([[5, 5, 1, 1]], 10, 10, 1)
    expect(maskedFraction(mask)).toBeCloseTo(9 / 100)
  })

  test('skips empty rectangles', () => {
    expect(maskedFraction(rectsToMask([[1, 1, 0, 5]], 10, 10, 2))).toBe(0)
  })
})

describe('compareImages', () => {
  test('identical images: no difference, SSIM 1', () => {
    const image = solid(64, 48, [240, 240, 240])
    drawRect(image, [10, 10, 20, 6], [20, 20, 20])
    const result = compareImages(image, {...image, data: image.data.slice()})
    expect(result.pixelDiffPct).toBe(0)
    expect(result.ssim).toBeCloseTo(1, 5)
    expect(result.maskedSsim).toBeNull()
  })

  test('a difference only inside text boxes disappears once text is masked', () => {
    const baseline = solid(80, 60, [250, 250, 250])
    const arm = solid(80, 60, [250, 250, 250])
    // Same "word" box, different glyph shapes (a font change)
    drawRect(baseline, [10, 10, 30, 8], [10, 10, 10])
    drawRect(arm, [10, 11, 34, 7], [10, 10, 10])
    const mask = rectsToMask([[10, 10, 34, 9]], 80, 60)
    const result = compareImages(arm, baseline, mask)
    expect(result.pixelDiffPct).toBeGreaterThan(0)
    expect(result.ssim).toBeLessThan(1)
    expect(result.maskedPixelDiffPct).toBe(0)
    expect(result.maskedSsim).toBeCloseTo(1, 5)
    expect(result.maskedFraction).toBeGreaterThan(0)
  })

  test('a difference outside text boxes still counts when masked', () => {
    const baseline = solid(80, 60, [250, 250, 250])
    const arm = solid(80, 60, [250, 250, 250])
    drawRect(arm, [50, 30, 20, 20], [255, 65, 0])
    const mask = rectsToMask([[0, 0, 20, 10]], 80, 60)
    const result = compareImages(arm, baseline, mask)
    expect(result.maskedPixelDiffPct).toBeGreaterThan(5)
    expect(result.maskedSsim).toBeLessThan(0.99)
  })

  test('pads images of different sizes and reports the mismatch', () => {
    const result = compareImages(solid(40, 40, [0, 0, 0]), solid(40, 30, [0, 0, 0]))
    expect(result.sizeMismatch).toBe(true)
    expect(result.height).toBe(40)
    expect(result.pixelDiffPct).toBeCloseTo(25, 0)
  })

  test('PNG round trip', () => {
    const image = solid(16, 12, [1, 2, 3])
    const decoded = decodePng(encodePng(image))
    expect(decoded.width).toBe(16)
    expect([...decoded.data.subarray(0, 4)]).toEqual([1, 2, 3, 255])
  })
})
