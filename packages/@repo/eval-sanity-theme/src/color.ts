export type Rgba = readonly [r: number, g: number, b: number, a: number]
type Lab = readonly [l: number, a: number, b: number]

const HEX_RE = /^#([0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/i
const RGBA_RE = /^rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)(?:[\s,/]+([\d.]+%?))?\s*\)$/i

export function parseColor(input: string): Rgba {
  const value = input.trim()
  if (value === 'transparent') return [0, 0, 0, 0]
  const hex = HEX_RE.exec(value)
  if (hex) {
    let digits = hex[1]
    if (digits.length <= 4) digits = [...digits].map((d) => d + d).join('')
    const channels = digits.match(/../g)!.map((pair) => parseInt(pair, 16) / 255)
    return [channels[0], channels[1], channels[2], channels[3] ?? 1]
  }
  const rgba = RGBA_RE.exec(value)
  if (rgba) {
    const alpha = rgba[4]
    return [
      Number(rgba[1]) / 255,
      Number(rgba[2]) / 255,
      Number(rgba[3]) / 255,
      alpha === undefined ? 1 : alpha.endsWith('%') ? parseFloat(alpha) / 100 : Number(alpha),
    ]
  }
  throw new Error(`Unsupported colour value: ${input}`)
}

function channelToHex(channel: number): string {
  return Math.round(Math.min(1, Math.max(0, channel)) * 255)
    .toString(16)
    .padStart(2, '0')
}

/** `#rrggbb`, or `#rrggbbaa` when the colour is translucent. */
export function formatHex([r, g, b, a]: Rgba): string {
  const rgb = `#${channelToHex(r)}${channelToHex(g)}${channelToHex(b)}`
  return a >= 1 ? rgb : `${rgb}${channelToHex(a)}`
}

export function normalizeHex(input: string): string {
  return formatHex(parseColor(input))
}

const toLinear = (c: number) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)
const fromLinear = (c: number) => (c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055)

function linearToOklab([r, g, b]: readonly number[]): Lab {
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b)
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b)
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b)
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ]
}

function oklabToLinear([L, a, b]: Lab): [number, number, number] {
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3
  return [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ]
}

export function toOklab(color: string): Lab {
  const [r, g, b] = parseColor(color)
  return linearToOklab([toLinear(r), toLinear(g), toLinear(b)])
}

export function toOklch(color: string): [l: number, c: number, h: number] {
  const [L, a, b] = toOklab(color)
  return [L, Math.hypot(a, b), ((Math.atan2(b, a) * 180) / Math.PI + 360) % 360]
}

function oklchToLab(l: number, c: number, h: number): Lab {
  const rad = (h * Math.PI) / 180
  return [l, c * Math.cos(rad), c * Math.sin(rad)]
}

function inGamut(l: number, c: number, h: number): boolean {
  return oklabToLinear(oklchToLab(l, c, h)).every((v) => v >= -1e-5 && v <= 1 + 1e-5)
}

/** Converts OKLCH to sRGB hex, reducing chroma (keeping lightness and hue) until it fits sRGB. */
export function oklchToHex(l: number, c: number, h: number): string {
  let chroma = c
  if (!inGamut(l, chroma, h)) {
    let low = 0
    let high = c
    for (let i = 0; i < 32; i++) {
      const mid = (low + high) / 2
      if (inGamut(l, mid, h)) low = mid
      else high = mid
    }
    chroma = low
  }
  const [r, g, b] = oklabToLinear(oklchToLab(l, chroma, h)).map(fromLinear)
  return formatHex([r, g, b, 1])
}

export function oklabDistance(a: string, b: string): number {
  const [l1, a1, b1] = toOklab(a)
  const [l2, a2, b2] = toOklab(b)
  return Math.hypot(l1 - l2, a1 - a2, b1 - b2)
}

/** Composites a translucent colour over an opaque backdrop, in sRGB like the browser does. */
export function composite(color: string, backdrop: string): string {
  const [r, g, b, a] = parseColor(color)
  const [br, bg, bb] = parseColor(backdrop)
  return formatHex([r * a + br * (1 - a), g * a + bg * (1 - a), b * a + bb * (1 - a), 1])
}

export function relativeLuminance(color: string): number {
  const [r, g, b] = parseColor(color).map(toLinear)
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

/** WCAG 2.2 contrast ratio. A translucent foreground is composited over the background first. */
export function contrastRatio(foreground: string, background: string): number {
  const fg = composite(foreground, background)
  const [high, low] = [relativeLuminance(fg), relativeLuminance(background)].toSorted(
    (x, y) => y - x,
  )
  return (high + 0.05) / (low + 0.05)
}
