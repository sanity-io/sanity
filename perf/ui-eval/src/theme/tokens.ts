import fs from 'node:fs'

import {parseColor, type Rgba} from './color'

/**
 * The contract with the theme package: `generated/resolved.json` holds every resolved token per
 * scheme, keyed by its dot path. Colours are hex or oklch strings, sizes are px.
 */
export interface ResolvedThemeTokens {
  version: 1
  accent: string
  light: Record<string, string>
  dark: Record<string, string>
}

export type Scheme = 'light' | 'dark'

export interface TokenIndex {
  colors: {path: string; value: string; rgba: Rgba}[]
  /** px value → token paths, per category. */
  radius: Map<number, string[]>
  space: Map<number, string[]>
  fontSize: Map<number, string[]>
  /** Lowercased first family of every font-family token → token paths. */
  fontFamilies: Map<string, string[]>
}

const PX = /^(-?\d+(?:\.\d+)?)px$/

export function loadThemeTokens(file: string): ResolvedThemeTokens {
  const parsed: unknown = JSON.parse(fs.readFileSync(file, 'utf8'))
  return validateThemeTokens(parsed, file)
}

export function validateThemeTokens(value: unknown, source = 'tokens'): ResolvedThemeTokens {
  const fail = (reason: string): never => {
    throw new Error(`${source}: ${reason} (expected {version: 1, accent, light: {}, dark: {}})`)
  }
  if (typeof value !== 'object' || value === null) return fail('not an object')
  const record = value as Record<string, unknown>
  if (record.version !== 1) fail(`unsupported version ${JSON.stringify(record.version)}`)
  if (typeof record.accent !== 'string') fail('missing accent')
  for (const scheme of ['light', 'dark'] as const) {
    const map = record[scheme]
    if (typeof map !== 'object' || map === null) fail(`missing ${scheme}`)
    for (const [key, entry] of Object.entries(map as Record<string, unknown>)) {
      if (typeof entry !== 'string' && typeof entry !== 'number') {
        fail(`${scheme}.${key} is not a string`)
      }
    }
  }
  return value as ResolvedThemeTokens
}

/** The first family of a `font-family` list, unquoted and lowercased. */
export function firstFontFamily(value: string): string {
  const first = value.split(',')[0] ?? ''
  return first
    .trim()
    .replace(/^['"]|['"]$/g, '')
    .toLowerCase()
}

function add(map: Map<number, string[]>, key: number, path: string) {
  const list = map.get(key)
  if (list) list.push(path)
  else map.set(key, [path])
}

function category(path: string): 'radius' | 'space' | 'fontSize' | 'fontFamily' | 'other' {
  const lower = path.toLowerCase()
  if (lower.includes('radius') || lower.includes('radii')) return 'radius'
  if (lower.includes('font') && lower.includes('family')) return 'fontFamily'
  // `font.text.0.icon-size` sizes icons, not text
  if (
    (lower.includes('font') || lower.includes('text')) &&
    lower.includes('size') &&
    !lower.includes('icon')
  )
    return 'fontSize'
  if (/space|spacing|gap|padding|inset/.test(lower)) return 'space'
  return 'other'
}

export function indexTokens(tokens: ResolvedThemeTokens, scheme: Scheme): TokenIndex {
  const index: TokenIndex = {
    colors: [],
    radius: new Map(),
    space: new Map(),
    fontSize: new Map(),
    fontFamilies: new Map(),
  }
  for (const [path, raw] of Object.entries(tokens[scheme])) {
    const value = String(raw).trim()
    const kind = category(path)
    if (kind === 'fontFamily') {
      const family = firstFontFamily(value)
      index.fontFamilies.set(family, [...(index.fontFamilies.get(family) ?? []), path])
      continue
    }
    const px = PX.exec(value) ?? (/^-?\d+(\.\d+)?$/.test(value) ? [value, value] : null)
    if (px) {
      const amount = Number.parseFloat(px[1])
      if (kind === 'radius') add(index.radius, amount, path)
      else if (kind === 'fontSize') add(index.fontSize, amount, path)
      else if (kind === 'space') add(index.space, amount, path)
      continue
    }
    const rgba = parseColor(value)
    if (rgba) index.colors.push({path, value, rgba})
  }
  return index
}
