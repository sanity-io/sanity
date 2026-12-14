import {readFileSync} from 'node:fs'
import {dirname, join} from 'node:path'
import {fileURLToPath} from 'node:url'

import {formatHex, oklchToHex, parseColor, toOklch} from './color.ts'

/** The `$extensions` namespace this package reads and writes. */
export const EXT = 'com.sanity.eval-theme'

export const PACKAGE_DIR = join(dirname(fileURLToPath(import.meta.url)), '..')
export const TOKENS_DIR = join(PACKAGE_DIR, 'tokens')

export const LAYERS = ['primitive', 'semantic', 'component'] as const
export type Layer = (typeof LAYERS)[number]

export const TOKEN_FILES: Record<Layer, string> = {
  primitive: 'primitives.tokens.json',
  semantic: 'semantic.tokens.json',
  component: 'component.tokens.json',
}

export type Scheme = 'light' | 'dark'
export const SCHEMES: readonly Scheme[] = ['light', 'dark']

export type TokenType =
  | 'color'
  | 'dimension'
  | 'fontFamily'
  | 'fontWeight'
  | 'number'
  | 'duration'
  | 'cubicBezier'
  | 'shadow'

interface DtcgColor {
  colorSpace: 'srgb'
  components: [number, number, number]
  alpha?: number
  hex: string
}
interface DtcgDimension {
  value: number
  unit: 'px' | 'rem'
}
interface DtcgDuration {
  value: number
  unit: 'ms' | 's'
}
interface DtcgShadowLayer {
  color: string | DtcgColor
  offsetX: DtcgDimension
  offsetY: DtcgDimension
  blur: DtcgDimension
  spread: DtcgDimension
  inset?: boolean
}
type DtcgValue =
  | string
  | number
  | string[]
  | number[]
  | DtcgColor
  | DtcgDimension
  | DtcgDuration
  | DtcgShadowLayer[]

export interface ThemeExtension {
  /** The value in the dark scheme, when it differs from `$value`. */
  modes?: {dark?: DtcgValue}
  /** Multiplies the alpha of the resolved colour (light, and dark unless `darkAlpha` is set). */
  alpha?: number
  darkAlpha?: number
  /** On a group: expands into one colour token per step, an OKLCH ramp around `seed`. */
  oklchRamp?: OklchRamp
}

export interface OklchRamp {
  seed: string
  /** The step that is the seed itself, unchanged. */
  seedStep: string
  /** OKLCH lightness per step; the seed step's entry is ignored. */
  lightness: Record<string, number>
  /** Chroma per step as a fraction of the seed's chroma, before gamut mapping to sRGB. */
  chroma: Record<string, number>
}

export interface SourceToken {
  $value: DtcgValue
  $type?: TokenType
  $description?: string
  $extensions?: Record<string, unknown>
}

interface FlatToken {
  path: string
  layer: Layer
  type: TokenType
  token: SourceToken
}

export interface ResolvedToken {
  path: string
  layer: Layer
  type: TokenType
  description?: string
  light: string
  dark: string
  /** One value for both schemes: colours that differ become `light-dark()`. */
  css: string
}

export type TokenTree = Record<string, unknown>

export function readTokenFiles(dir = TOKENS_DIR): Record<Layer, TokenTree> {
  const trees = {} as Record<Layer, TokenTree>
  for (const layer of LAYERS) {
    trees[layer] = JSON.parse(readFileSync(join(dir, TOKEN_FILES[layer]), 'utf8'))
  }
  return trees
}

function isToken(node: unknown): node is SourceToken {
  return typeof node === 'object' && node !== null && '$value' in node
}

function themeExtension(node: {$extensions?: Record<string, unknown>}): ThemeExtension {
  return (node.$extensions?.[EXT] as ThemeExtension | undefined) ?? {}
}

function flatten(trees: Record<Layer, TokenTree>): Map<string, FlatToken> {
  const flat = new Map<string, FlatToken>()
  const ramps: {path: string; layer: Layer; ramp: OklchRamp}[] = []

  function walk(node: TokenTree, path: string[], layer: Layer, inheritedType?: TokenType) {
    const type = (node.$type as TokenType | undefined) ?? inheritedType
    const ramp = themeExtension(node as Pick<SourceToken, '$extensions'>).oklchRamp
    if (ramp) ramps.push({path: path.join('.'), layer, ramp})
    for (const [key, child] of Object.entries(node)) {
      if (key.startsWith('$')) continue
      const childPath = [...path, key]
      if (isToken(child)) {
        const childType = child.$type ?? type
        if (!childType) throw new Error(`Token ${childPath.join('.')} has no $type`)
        const dotted = childPath.join('.')
        if (flat.has(dotted)) throw new Error(`Duplicate token ${dotted}`)
        flat.set(dotted, {path: dotted, layer, type: childType, token: child})
      } else if (typeof child === 'object' && child !== null) {
        walk(child as TokenTree, childPath, layer, type)
      }
    }
  }
  for (const layer of LAYERS) walk(trees[layer], [], layer)

  for (const {path, layer, ramp} of ramps) {
    const seedHex = resolveColorRef(flat, ramp.seed)
    const [seedL, seedC, seedH] = toOklch(seedHex)
    for (const step of Object.keys(ramp.lightness)) {
      const hex =
        step === ramp.seedStep
          ? seedHex
          : oklchToHex(ramp.lightness[step], seedC * (ramp.chroma[step] ?? 1), seedH)
      const stepPath = `${path}.${step}`
      if (flat.has(stepPath)) throw new Error(`Ramp step ${stepPath} is also declared as a token`)
      flat.set(stepPath, {
        path: stepPath,
        layer,
        type: 'color',
        token: {
          $value: hex,
          $description:
            step === ramp.seedStep
              ? `The ramp seed, ${ramp.seed}`
              : `OKLCH ramp step around ${ramp.seed} (L ${ramp.lightness[step]} vs the seed's ${seedL.toFixed(3)})`,
        },
      })
    }
  }
  return flat
}

function resolveColorRef(flat: Map<string, FlatToken>, ref: string): string {
  const path = aliasPath(ref)
  if (!path) throw new Error(`Expected an alias, got ${ref}`)
  const target = flat.get(path)
  if (!target) throw new Error(`Unknown alias ${ref}`)
  return colorToCss(target.token.$value as DtcgColor | string)
}

function aliasPath(value: unknown): string | undefined {
  if (typeof value !== 'string') return undefined
  const match = /^\{([^}]+)\}$/.exec(value)
  return match?.[1]
}

function colorToCss(value: DtcgColor | string): string {
  if (typeof value === 'string') return formatHex(parseColor(value))
  const [r, g, b, a] = parseColor(value.hex)
  return formatHex([r, g, b, (value.alpha ?? 1) * a])
}

function withAlpha(hex: string, alpha: number | undefined): string {
  if (alpha === undefined || alpha === 1) return hex
  const [r, g, b, a] = parseColor(hex)
  return formatHex([r, g, b, a * alpha])
}

function formatNumber(n: number): string {
  return String(Number(n.toFixed(4)))
}

function dimensionToCss(value: DtcgDimension | number | string): string {
  if (typeof value === 'number') return `${formatNumber(value)}px`
  if (typeof value === 'string') return value
  return `${formatNumber(value.value)}${value.unit}`
}

function fontFamilyToCss(value: string | string[]): string {
  const families = Array.isArray(value) ? value : [value]
  return families.map((family) => (/[\s\d]/.test(family) ? `"${family}"` : family)).join(', ')
}

interface ResolveContext {
  flat: Map<string, FlatToken>
  stack: string[]
}

function resolveValue(ctx: ResolveContext, entry: FlatToken, scheme: Scheme): string {
  if (ctx.stack.includes(entry.path)) {
    throw new Error(`Circular alias: ${[...ctx.stack, entry.path].join(' -> ')}`)
  }
  ctx.stack.push(entry.path)
  try {
    const ext = themeExtension(entry.token)
    const raw =
      scheme === 'dark' && ext.modes?.dark !== undefined ? ext.modes.dark : entry.token.$value
    const alpha = scheme === 'dark' ? (ext.darkAlpha ?? ext.alpha) : ext.alpha

    const ref = aliasPath(raw)
    if (ref) {
      const target = ctx.flat.get(ref)
      if (!target) throw new Error(`Unknown alias {${ref}} in ${entry.path}`)
      if (target.type !== entry.type) {
        throw new Error(`${entry.path} (${entry.type}) aliases {${ref}} (${target.type})`)
      }
      const resolved = resolveValue(ctx, target, scheme)
      return entry.type === 'color' ? withAlpha(resolved, alpha) : resolved
    }

    switch (entry.type) {
      case 'color':
        return withAlpha(colorToCss(raw as DtcgColor | string), alpha)
      case 'dimension':
        return dimensionToCss(raw as DtcgDimension)
      case 'duration': {
        const duration = raw as DtcgDuration
        return `${formatNumber(duration.value)}${duration.unit}`
      }
      case 'fontFamily':
        return fontFamilyToCss(raw as string | string[])
      case 'fontWeight':
      case 'number':
        return formatNumber(raw as number)
      case 'cubicBezier':
        return `cubic-bezier(${(raw as number[]).map(formatNumber).join(', ')})`
      case 'shadow':
        return shadowToCss(ctx, raw as DtcgShadowLayer[], entry.path, scheme)
      default: {
        const exhaustive: never = entry.type
        throw new Error(`Unknown token type ${String(exhaustive)}`)
      }
    }
  } finally {
    ctx.stack.pop()
  }
}

function shadowColor(ctx: ResolveContext, color: string | DtcgColor, path: string, scheme: Scheme) {
  const ref = aliasPath(color)
  if (!ref) return colorToCss(color)
  const target = ctx.flat.get(ref)
  if (!target) throw new Error(`Unknown alias {${ref}} in ${path}`)
  return resolveValue(ctx, target, scheme)
}

function shadowToCss(
  ctx: ResolveContext,
  layers: DtcgShadowLayer[],
  path: string,
  scheme: Scheme | 'both',
): string {
  return layers
    .map((layer) => {
      const color =
        scheme === 'both'
          ? lightDark(
              shadowColor(ctx, layer.color, path, 'light'),
              shadowColor(ctx, layer.color, path, 'dark'),
            )
          : shadowColor(ctx, layer.color, path, scheme)
      const geometry = [layer.offsetX, layer.offsetY, layer.blur, layer.spread]
        .map((d) => dimensionToCss(d))
        .join(' ')
      return `${layer.inset ? 'inset ' : ''}${geometry} ${color}`
    })
    .join(', ')
}

export function lightDark(light: string, dark: string): string {
  return light === dark ? light : `light-dark(${light}, ${dark})`
}

function rawShadowLayers(ctx: ResolveContext, entry: FlatToken): DtcgShadowLayer[] {
  const ref = aliasPath(entry.token.$value)
  if (!ref) return entry.token.$value as DtcgShadowLayer[]
  const target = ctx.flat.get(ref)
  if (!target) throw new Error(`Unknown alias {${ref}} in ${entry.path}`)
  return rawShadowLayers(ctx, target)
}

export interface ResolvedTheme {
  tokens: ResolvedToken[]
  byPath: Map<string, ResolvedToken>
}

/** Resolves every token, primitives first, in source order. Ramp steps come last in their layer. */
export function resolveTheme(trees: Record<Layer, TokenTree> = readTokenFiles()): ResolvedTheme {
  const flat = flatten(trees)
  const ctx: ResolveContext = {flat, stack: []}
  const tokens: ResolvedToken[] = []
  for (const layer of LAYERS) {
    for (const entry of flat.values()) {
      if (entry.layer !== layer) continue
      const light = resolveValue(ctx, entry, 'light')
      const dark = resolveValue(ctx, entry, 'dark')
      const css =
        entry.type === 'shadow'
          ? shadowToCss(ctx, rawShadowLayers(ctx, entry), entry.path, 'both')
          : entry.type === 'color'
            ? lightDark(light, dark)
            : light
      if (entry.type !== 'color' && entry.type !== 'shadow' && light !== dark) {
        throw new Error(`${entry.path}: only colours and shadows may differ per scheme`)
      }
      tokens.push({
        path: entry.path,
        layer,
        type: entry.type,
        description: entry.token.$description,
        light,
        dark,
        css,
      })
    }
  }
  return {tokens, byPath: new Map(tokens.map((t) => [t.path, t]))}
}

/** `color.solid.primary.enabled.bg` → `--sanity-color-solid-primary-enabled-bg` */
export function cssVarName(path: string): string {
  return `--sanity-${path.replaceAll('.', '-')}`
}
