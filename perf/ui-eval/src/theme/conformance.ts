import {colorDistance, parseColor, toHex} from './color'
import {firstFontFamily, type TokenIndex} from './tokens'

/** Computed styles of one sampled element, as collected in the page (see `shots/collect.ts`). */
export interface StyleSample {
  el: string
  color: string
  backgroundColor: string
  borderColor: string | null
  borderRadius: string
  fontFamily: string
  fontSize: string
  padding: [string, string, string, string]
  gap: string
}

export const THEME_PROPERTIES = [
  'color',
  'backgroundColor',
  'borderColor',
  'fontFamily',
  'fontSize',
  'borderRadius',
  'spacing',
] as const
export type ThemeProperty = (typeof THEME_PROPERTIES)[number]

export interface PropertyResult {
  checked: number
  matched: number
  /** Values that resolve to no token: normalised value → occurrences and the nearest token. */
  misses: Record<string, {count: number; nearest?: string; distance?: number; example: string}>
}

export type ConformanceResult = Record<ThemeProperty, PropertyResult>

export interface ConformanceOptions {
  /** Largest 8-bit channel distance that still counts as the token's colour. */
  colorTolerance: number
  /** Largest px difference that still counts as a size token. */
  sizeTolerance: number
}

const DEFAULT_CONFORMANCE_OPTIONS: ConformanceOptions = {
  colorTolerance: 2,
  sizeTolerance: 0.5,
}

function emptyResult(): ConformanceResult {
  const result = {} as ConformanceResult
  for (const property of THEME_PROPERTIES) result[property] = {checked: 0, matched: 0, misses: {}}
  return result
}

function miss(
  result: PropertyResult,
  value: string,
  example: string,
  nearest?: string,
  distance?: number,
) {
  const entry = result.misses[value]
  if (entry) entry.count += 1
  else result.misses[value] = {count: 1, nearest, distance, example}
}

function px(value: string): number | null {
  const match = /^(-?\d+(?:\.\d+)?)px$/.exec(value.trim())
  return match ? Number.parseFloat(match[1]) : null
}

function nearestSize(map: Map<number, string[]>, value: number) {
  let best: {path: string; distance: number} | undefined
  for (const [size, paths] of map) {
    const distance = Math.abs(size - value)
    if (!best || distance < best.distance) best = {path: paths[0], distance}
  }
  return best
}

function checkColor(
  result: PropertyResult,
  value: string | null,
  example: string,
  index: TokenIndex,
  options: ConformanceOptions,
) {
  if (!value) return
  const rgba = parseColor(value)
  // Fully transparent paints nothing, and `currentcolor`/keywords are not concrete colours
  if (!rgba || rgba.a === 0) return
  result.checked += 1
  let best: {path: string; distance: number} | undefined
  for (const token of index.colors) {
    const distance = colorDistance(rgba, token.rgba)
    if (!best || distance < best.distance) best = {path: token.path, distance}
    if (distance === 0) break
  }
  if (best && best.distance <= options.colorTolerance) result.matched += 1
  else miss(result, toHex(rgba), example, best?.path, best?.distance)
}

function checkSize(
  result: PropertyResult,
  value: string,
  example: string,
  map: Map<number, string[]>,
  options: ConformanceOptions,
) {
  const amount = px(value)
  // Zero applies no token, so it neither passes nor fails the check
  if (amount === null || amount === 0) return
  result.checked += 1
  const best = nearestSize(map, amount)
  if (best && best.distance <= options.sizeTolerance) result.matched += 1
  else miss(result, `${amount}px`, example, best?.path, best?.distance)
}

/** Checks every sampled computed value against the token values of the same scheme. */
export function checkConformance(
  samples: StyleSample[],
  index: TokenIndex,
  options: ConformanceOptions = DEFAULT_CONFORMANCE_OPTIONS,
): ConformanceResult {
  const result = emptyResult()
  for (const sample of samples) {
    checkColor(result.color, sample.color, sample.el, index, options)
    checkColor(result.backgroundColor, sample.backgroundColor, sample.el, index, options)
    checkColor(result.borderColor, sample.borderColor, sample.el, index, options)

    const family = firstFontFamily(sample.fontFamily)
    if (family) {
      result.fontFamily.checked += 1
      if (index.fontFamilies.has(family)) result.fontFamily.matched += 1
      else miss(result.fontFamily, family, sample.el)
    }
    checkSize(result.fontSize, sample.fontSize, sample.el, index.fontSize, options)
    // A pill radius (9999px or 50%) is the "full" end of any radius scale
    const radius = sample.borderRadius.split(' ')[0] ?? ''
    if (!radius.endsWith('%') && (px(radius) ?? 0) < 999) {
      checkSize(result.borderRadius, radius, sample.el, index.radius, options)
    }
    for (const side of sample.padding) {
      checkSize(result.spacing, side, sample.el, index.space, options)
    }
    if (sample.gap && sample.gap !== 'normal') {
      checkSize(result.spacing, sample.gap.split(' ')[0], sample.el, index.space, options)
    }
  }
  return result
}

export function mergeConformance(results: ConformanceResult[]): ConformanceResult {
  const merged = emptyResult()
  for (const result of results) {
    for (const property of THEME_PROPERTIES) {
      const target = merged[property]
      const source = result[property]
      target.checked += source.checked
      target.matched += source.matched
      for (const [value, entry] of Object.entries(source.misses)) {
        const existing = target.misses[value]
        if (existing) existing.count += entry.count
        else target.misses[value] = {...entry}
      }
    }
  }
  return merged
}

/** Matched share over every checked value, 0–1 (1 when nothing was checked). */
/** Share of checked values that matched a token; null when nothing was checked. */
export function conformanceScore(result: ConformanceResult): number | null {
  let checked = 0
  let matched = 0
  for (const property of THEME_PROPERTIES) {
    checked += result[property].checked
    matched += result[property].matched
  }
  return checked === 0 ? null : matched / checked
}
