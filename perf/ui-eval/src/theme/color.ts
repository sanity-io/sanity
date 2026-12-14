/**
 * Colour normalisation for theme conformance: every CSS colour Chrome can report from
 * `getComputedStyle` (rgb/rgba, hex, hsl, oklch, oklab, `color(srgb|srgb-linear|display-p3 …)`)
 * and every value the shared theme tokens use (hex, oklch) is converted to 8-bit sRGB plus alpha,
 * so two notations of the same colour compare equal.
 */

/** sRGB channels 0–255 (unrounded, may exceed the gamut before clamping) and alpha 0–1. */
export interface Rgba {
  r: number
  g: number
  b: number
  a: number
}

const NAMED: Record<string, Rgba> = {
  transparent: {r: 0, g: 0, b: 0, a: 0},
  black: {r: 0, g: 0, b: 0, a: 1},
  white: {r: 255, g: 255, b: 255, a: 1},
  red: {r: 255, g: 0, b: 0, a: 1},
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value))
}

function srgbEncode(linear: number): number {
  const sign = linear < 0 ? -1 : 1
  const abs = Math.abs(linear)
  const encoded = abs <= 0.0031308 ? 12.92 * abs : 1.055 * abs ** (1 / 2.4) - 0.055
  return sign * encoded
}

function srgbDecode(encoded: number): number {
  const sign = encoded < 0 ? -1 : 1
  const abs = Math.abs(encoded)
  const linear = abs <= 0.04045 ? abs / 12.92 : ((abs + 0.055) / 1.055) ** 2.4
  return sign * linear
}

function fromLinear(r: number, g: number, b: number, a: number): Rgba {
  return {r: srgbEncode(r) * 255, g: srgbEncode(g) * 255, b: srgbEncode(b) * 255, a}
}

function oklabToRgba(l: number, aAxis: number, bAxis: number, alpha: number): Rgba {
  const l_ = l + 0.3963377774 * aAxis + 0.2158037573 * bAxis
  const m_ = l - 0.1055613458 * aAxis - 0.0638541728 * bAxis
  const s_ = l - 0.0894841775 * aAxis - 1.291485548 * bAxis
  const lc = l_ ** 3
  const mc = m_ ** 3
  const sc = s_ ** 3
  return fromLinear(
    4.0767416621 * lc - 3.3077115913 * mc + 0.2309699292 * sc,
    -1.2684380046 * lc + 2.6097574011 * mc - 0.3413193965 * sc,
    -0.0041960863 * lc - 0.7034186147 * mc + 1.707614701 * sc,
    alpha,
  )
}

/** Linear display-p3 to linear sRGB (D65), via XYZ. */
const P3_TO_SRGB = [
  [1.22494017628056, -0.22494017628056, 0],
  [-0.042056954709688, 1.042056954709688, 0],
  [-0.019637554590334, -0.078636045550632, 1.098273600140966],
]

function hslToRgba(h: number, s: number, l: number, a: number): Rgba {
  const degrees = ((h % 360) + 360) % 360
  const f = (n: number) => {
    const k = (n + degrees / 30) % 12
    const amount = s * Math.min(l, 1 - l)
    return l - amount * Math.max(-1, Math.min(k - 3, 9 - k, 1))
  }
  return {r: f(0) * 255, g: f(8) * 255, b: f(4) * 255, a}
}

/** Splits the inside of a CSS colour function into its channels and optional alpha. */
function splitArgs(inner: string): {channels: string[]; alpha?: string} {
  const [main, alpha] = inner.split('/').map((part) => part.trim())
  const channels = main.includes(',')
    ? main.split(',').map((part) => part.trim())
    : main.split(/\s+/).filter(Boolean)
  if (alpha === undefined && main.includes(',') && channels.length === 4) {
    return {channels: channels.slice(0, 3), alpha: channels[3]}
  }
  return {channels, alpha}
}

/** A number, a percentage of `percentOf`, or `none` (0). */
function num(token: string | undefined, percentOf = 1): number {
  if (token === undefined || token === 'none') return 0
  if (token.endsWith('%')) return (Number.parseFloat(token) / 100) * percentOf
  return Number.parseFloat(token)
}

function hue(token: string | undefined): number {
  if (token === undefined || token === 'none') return 0
  const value = Number.parseFloat(token)
  if (token.endsWith('turn')) return value * 360
  if (token.endsWith('rad')) return (value * 180) / Math.PI
  if (token.endsWith('grad')) return value * 0.9
  return value
}

function alphaOf(token: string | undefined): number {
  if (token === undefined) return 1
  return clamp(num(token), 0, 1)
}

const expandHexDigit = (value: string) => value + value

function parseHex(hex: string): Rgba | null {
  const digits = hex.slice(1)
  if (!/^[0-9a-f]+$/i.test(digits)) return null
  let parts: string[]
  if (digits.length === 3 || digits.length === 4) parts = digits.split('').map(expandHexDigit)
  else if (digits.length === 6 || digits.length === 8) parts = digits.match(/../g) ?? []
  else return null
  const [r, g, b, a] = parts.map((part) => Number.parseInt(part, 16))
  return {r, g, b, a: a === undefined ? 1 : a / 255}
}

/** Parses a CSS colour string. Returns `null` for values that are not a concrete colour. */
export function parseColor(input: string): Rgba | null {
  const value = input.trim().toLowerCase()
  if (!value) return null
  if (value in NAMED) return {...NAMED[value]}
  if (value.startsWith('#')) return parseHex(value)
  const match = /^([a-z-]+)\((.*)\)$/s.exec(value)
  if (!match) return null
  const [, fn, inner] = match
  const {channels, alpha} = splitArgs(inner)
  switch (fn) {
    case 'rgb':
    case 'rgba': {
      const [r, g, b] = channels.map((channel) => num(channel, 255))
      return {r, g, b, a: alphaOf(alpha)}
    }
    case 'hsl':
    case 'hsla': {
      return hslToRgba(hue(channels[0]), num(channels[1], 1), num(channels[2], 1), alphaOf(alpha))
    }
    case 'oklch': {
      const l = num(channels[0], 1)
      const c = num(channels[1], 0.4)
      const h = (hue(channels[2]) * Math.PI) / 180
      return oklabToRgba(l, c * Math.cos(h), c * Math.sin(h), alphaOf(alpha))
    }
    case 'oklab': {
      return oklabToRgba(
        num(channels[0], 1),
        num(channels[1], 0.4),
        num(channels[2], 0.4),
        alphaOf(alpha),
      )
    }
    case 'color': {
      const [space, ...rest] = channels
      const [x, y, z] = rest.map((channel) => num(channel, 1))
      const a = alphaOf(alpha)
      if (space === 'srgb') return {r: x * 255, g: y * 255, b: z * 255, a}
      if (space === 'srgb-linear') return fromLinear(x, y, z, a)
      if (space === 'display-p3') {
        const linear = [x, y, z].map(srgbDecode)
        const [r, g, b] = P3_TO_SRGB.map((row) => row.reduce((sum, k, i) => sum + k * linear[i], 0))
        return fromLinear(r, g, b, a)
      }
      return null
    }
    default:
      return null
  }
}

/** Rounds and clamps to 8-bit channels, the precision the browser paints with. */
export function quantize(color: Rgba): Rgba {
  return {
    r: Math.round(clamp(color.r, 0, 255)),
    g: Math.round(clamp(color.g, 0, 255)),
    b: Math.round(clamp(color.b, 0, 255)),
    a: Math.round(clamp(color.a, 0, 1) * 1000) / 1000,
  }
}

const hexByte = (value: number) => value.toString(16).padStart(2, '0')

export function toHex(color: Rgba): string {
  const q = quantize(color)
  const base = `#${hexByte(q.r)}${hexByte(q.g)}${hexByte(q.b)}`
  return q.a < 1 ? `${base}${hexByte(Math.round(q.a * 255))}` : base
}

/**
 * Distance in 8-bit sRGB steps: the largest channel difference, plus the alpha difference scaled
 * to the same 0–255 range. 0 means identical once painted.
 */
export function colorDistance(a: Rgba, b: Rgba): number {
  const qa = quantize(a)
  const qb = quantize(b)
  return Math.max(
    Math.abs(qa.r - qb.r),
    Math.abs(qa.g - qb.g),
    Math.abs(qa.b - qb.b),
    Math.round(Math.abs(qa.a - qb.a) * 255),
  )
}

export function normalizeColor(input: string): string | null {
  const parsed = parseColor(input)
  return parsed ? toHex(parsed) : null
}
