import pixelmatch from 'pixelmatch'
import {PNG} from 'pngjs'
import {ssim} from 'ssim.js'

import {maskedFraction, paintMask} from './mask'

export interface RgbaImage {
  width: number
  height: number
  data: Uint8Array
}

export interface CompareResult {
  width: number
  height: number
  /** True when the two images had different sizes; both were padded to the larger one. */
  sizeMismatch: boolean
  /** Share of pixels pixelmatch counts as different, 0–100. */
  pixelDiffPct: number
  /** Mean SSIM over the whole image, 0–1 (1 = identical). */
  ssim: number
  /** The same two numbers with text regions excluded (`null` when no mask was given). */
  maskedPixelDiffPct: number | null
  maskedSsim: number | null
  /** Share of the image the text mask covers, 0–1. */
  maskedFraction: number
  /** RGBA diff visualisation (pixelmatch output), same size as `width`×`height`. */
  diff: RgbaImage
}

/** SSIM window: ssim.js's default 11×11, sampled at full resolution so the map lines up with the mask. */
const SSIM_WINDOW = 11
const PIXELMATCH_THRESHOLD = 0.1

export function decodePng(buffer: Buffer): RgbaImage {
  const png = PNG.sync.read(buffer)
  return {width: png.width, height: png.height, data: new Uint8Array(png.data)}
}

export function encodePng(image: RgbaImage): Buffer {
  const png = new PNG({width: image.width, height: image.height})
  png.data = Buffer.from(image.data)
  return PNG.sync.write(png)
}

/** Copies `image` onto a white canvas of `width`×`height`. */
function padTo(image: RgbaImage, width: number, height: number): RgbaImage {
  if (image.width === width && image.height === height) return image
  const data = new Uint8Array(width * height * 4).fill(255)
  for (let row = 0; row < image.height; row++) {
    data.set(
      image.data.subarray(row * image.width * 4, (row + 1) * image.width * 4),
      row * width * 4,
    )
  }
  return {width, height, data}
}

function meanSsim(a: RgbaImage, b: RgbaImage, mask?: Uint8Array): number {
  if (a.width < SSIM_WINDOW || a.height < SSIM_WINDOW) return Number.NaN
  const result = ssim(a, b, {
    map: true,
    ssim: 'gaussian',
    downsample: false,
    windowSize: SSIM_WINDOW,
  })
  if (!mask) return result.mssim
  const map = result.ssim_map
  const half = Math.floor(SSIM_WINDOW / 2)
  let sum = 0
  let count = 0
  for (let my = 0; my < map.height; my++) {
    const rowOffset = (my + half) * a.width + half
    for (let mx = 0; mx < map.width; mx++) {
      if (mask[rowOffset + mx]) continue
      sum += map.data[my * map.width + mx]
      count += 1
    }
  }
  // Everything masked: nothing left to disagree on
  return count === 0 ? 1 : sum / count
}

/**
 * Raw and text-masked pixel difference and SSIM of two screenshots. The mask (one byte per
 * pixel, see `rectsToMask`) removes text so that a font change alone does not dominate the score:
 * masked pixels are skipped by pixelmatch, painted one flat colour in both images before SSIM,
 * and SSIM windows centred on them are left out of the mean.
 */
export function compareImages(
  first: RgbaImage,
  second: RgbaImage,
  mask?: Uint8Array,
): CompareResult {
  const width = Math.max(first.width, second.width)
  const height = Math.max(first.height, second.height)
  const a = padTo(first, width, height)
  const b = padTo(second, width, height)
  const total = width * height
  const diff = new Uint8Array(total * 4)
  const different = pixelmatch(a.data, b.data, diff, width, height, {
    threshold: PIXELMATCH_THRESHOLD,
  })

  let maskedPixelDiffPct: number | null = null
  let maskedSsim: number | null = null
  let fraction = 0
  if (mask) {
    if (mask.length !== total) throw new Error(`mask has ${mask.length} pixels, image ${total}`)
    fraction = maskedFraction(mask)
    const unmasked = total - Math.round(fraction * total)
    const maskedDifferent = pixelmatch(a.data, b.data, null, width, height, {
      threshold: PIXELMATCH_THRESHOLD,
      ignoreMask: mask,
    })
    maskedPixelDiffPct = unmasked === 0 ? 0 : (maskedDifferent / unmasked) * 100
    const ma = {width, height, data: a.data.slice()}
    const mb = {width, height, data: b.data.slice()}
    paintMask(ma.data, mask)
    paintMask(mb.data, mask)
    maskedSsim = meanSsim(ma, mb, mask)
  }

  return {
    width,
    height,
    sizeMismatch: first.width !== second.width || first.height !== second.height,
    pixelDiffPct: (different / total) * 100,
    ssim: meanSsim(a, b),
    maskedPixelDiffPct,
    maskedSsim,
    maskedFraction: fraction,
    diff: {width, height, data: diff},
  }
}
