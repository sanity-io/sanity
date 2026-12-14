import {lightDark, type ResolvedTheme} from '../tokens.ts'
import {GENERATED_NOTE} from './css.ts'

export interface AstryxSeed {
  source: {package: string; version: string}
  themeAttribute: string
  groups: Record<string, Record<string, string>>
}

interface Pair {
  light: string
  dark: string
}
type Source = string | ((get: (path: string) => Pair) => Pair)

const STATUS_TONES = {info: 'primary', success: 'positive', warning: 'caution', error: 'critical'}
// Astryx's decorative hues, from v4's palette. Astryx's teal has no v4 swatch and keeps its default.
const HUES: Record<string, string> = {
  blue: 'blue',
  cyan: 'cyan',
  gray: 'gray',
  green: 'green',
  orange: 'orange',
  pink: 'magenta',
  purple: 'purple',
  red: 'red',
  yellow: 'yellow',
}

const paletteSteps =
  (hue: string, light: string, dark: string): Source =>
  (get) => ({
    light: get(`palette.${hue}.${light}`).light,
    dark: get(`palette.${hue}.${dark}`).light,
  })

const leading =
  (role: string, size: number): Source =>
  (get) => {
    const ratio = String(
      Number(
        (
          parseFloat(get(`font.${role}.${size}.line-height`).light) /
          parseFloat(get(`font.${role}.${size}.font-size`).light)
        ).toFixed(4),
      ),
    )
    return {light: ratio, dark: ratio}
  }

function textStyle(
  name: string,
  role: string,
  size: number,
  weight: string,
): Record<string, Source> {
  return {
    [`--text-${name}-size`]: `font.${role}.${size}.font-size`,
    [`--text-${name}-weight`]: weight,
    [`--text-${name}-leading`]: leading(role, size),
  }
}

/**
 * Astryx token → theme token. Spacing and motion keep Astryx's values: its spacing is the same 4px grid
 * where v4's scale overlaps it (v4 steps 0–3), and the studio's own styles read `--sanity-space-*`.
 */
export const ASTRYX_MAP: Record<string, Source> = {
  '--color-accent': 'color.solid.primary.enabled.bg',
  '--color-accent-muted': 'color.surface.primary.bg',
  '--color-on-accent': 'color.solid.primary.enabled.fg',
  '--color-neutral': 'color.surface.default.muted-bg',
  '--color-background-surface': 'color.surface.default.bg',
  '--color-background-body': 'color.surface.default.bg',
  '--color-overlay': 'color.surface.default.backdrop',
  '--color-overlay-hover': 'color.ghost.default.hovered.bg',
  '--color-overlay-pressed': 'color.ghost.default.pressed.bg',
  '--color-background-muted': 'color.surface.default.muted-bg',
  '--color-text-primary': 'color.surface.default.fg',
  '--color-text-secondary': 'color.surface.default.muted-fg',
  '--color-text-disabled': 'color.ghost.default.disabled.fg',
  '--color-text-accent': 'color.surface.default.link',
  '--color-on-dark': 'palette.white',
  '--color-on-light': 'palette.black',
  '--color-icon-accent': 'color.surface.default.link',
  '--color-icon-primary': 'color.surface.default.fg',
  '--color-icon-secondary': 'color.surface.default.icon',
  '--color-icon-disabled': 'color.ghost.default.disabled.fg',
  '--color-background-card': 'color.surface.default.bg',
  '--color-background-popover': 'color.surface.default.bg',
  '--color-background-inverted': 'color.surface.default.fg',
  '--color-background-error-inverted': 'color.solid.critical.enabled.bg',
  ...Object.fromEntries(
    Object.entries(STATUS_TONES).flatMap(([status, tone]) => [
      [`--color-${status}`, `color.solid.${tone}.enabled.bg`],
      [`--color-${status}-muted`, `color.surface.${tone}.bg`],
      [`--color-on-${status}`, `color.solid.${tone}.enabled.fg`],
      [`--color-on-${status}-muted`, `color.surface.${tone}.fg`],
      [`--color-text-${status}`, `color.surface.${tone}.fg`],
      [`--color-icon-${status}`, `color.surface.${tone}.icon`],
      [`--color-border-${status}`, `color.surface.${tone}.border`],
    ]),
  ),
  '--color-border': 'color.surface.default.border',
  '--color-border-emphasized': 'color.input.default.hovered.border',
  '--color-border-control': 'color.input.default.enabled.border',
  '--color-skeleton': 'color.surface.default.skeleton-from',
  '--color-track': 'color.surface.default.muted-bg',
  '--color-shadow': 'color.shadow.umbra',
  '--color-tint-hover': 'color.ghost.default.hovered.bg',
  ...Object.fromEntries(
    Object.entries(HUES).flatMap(([name, hue]) => [
      [`--color-background-${name}`, paletteSteps(hue, '50', '950')],
      [`--color-border-${name}`, paletteSteps(hue, '200', '800')],
      [`--color-icon-${name}`, paletteSteps(hue, '500', '400')],
      [`--color-text-${name}`, paletteSteps(hue, '700', '300')],
    ]),
  ),
  '--border-width': 'size.border-width',
  '--focus-outline-width': 'focus-ring.width',
  '--focus-outline-color': 'color.focus-ring',
  '--focus-outline-offset': 'focus-ring.offset',
  // v4: buttons and inputs radius 2, popovers and cards 3, dialogs 4
  '--radius-inner': 'radius.2',
  '--radius-element': 'radius.2',
  '--radius-container': 'radius.3',
  '--radius-page': 'radius.4',
  // v4: tooltips shadow 2, popovers 3, dialogs 4
  '--shadow-low': 'elevation.2',
  '--shadow-med': 'elevation.3',
  '--shadow-high': 'elevation.4',
  '--font-family-body': 'font.family.sans',
  '--font-family-heading': 'font.family.sans',
  '--font-family-code': 'font.family.mono',
  '--font-weight-normal': 'font.text.weight.regular',
  '--font-weight-medium': 'font.text.weight.medium',
  '--font-weight-semibold': 'font.text.weight.semibold',
  '--font-weight-bold': 'font.text.weight.bold',
  // v4 defaults: Text size 2, Heading size 2, Code size 1; studio labels are Text size 1, medium
  ...textStyle('body', 'text', 2, 'font.text.weight.regular'),
  ...textStyle('large', 'text', 3, 'font.text.weight.regular'),
  ...textStyle('label', 'text', 1, 'font.text.weight.medium'),
  ...textStyle('supporting', 'text', 1, 'font.text.weight.regular'),
  ...textStyle('code', 'code', 1, 'font.code.weight.regular'),
  ...textStyle('heading-1', 'heading', 4, 'font.heading.weight.regular'),
  ...textStyle('heading-2', 'heading', 3, 'font.heading.weight.regular'),
  ...textStyle('heading-3', 'heading', 2, 'font.heading.weight.regular'),
  ...textStyle('heading-4', 'heading', 1, 'font.heading.weight.regular'),
  ...textStyle('heading-5', 'heading', 0, 'font.heading.weight.regular'),
  ...textStyle('heading-6', 'heading', 0, 'font.heading.weight.regular'),
}

export function astryxNames(seed: AstryxSeed): Set<string> {
  return new Set(Object.values(seed.groups).flatMap((group) => Object.keys(group)))
}

export function resolveAstryx(theme: ResolvedTheme, seed: AstryxSeed): [string, Pair][] {
  const names = astryxNames(seed)
  const get = (path: string): Pair => {
    const token = theme.byPath.get(path)
    if (!token) throw new Error(`Astryx mapping references unknown token ${path}`)
    return token.type === 'shadow' ? {light: token.css, dark: token.css} : token
  }
  return Object.entries(ASTRYX_MAP).map(([name, source]) => {
    if (!names.has(name)) {
      throw new Error(`${name} is not an Astryx ${seed.source.version} token`)
    }
    return [name, typeof source === 'string' ? get(source) : source(get)]
  })
}

function header(seed: AstryxSeed) {
  return `${GENERATED_NOTE} Token names: ${seed.source.package} ${seed.source.version}.`
}

/**
 * Native Astryx overrides in Astryx's own `astryx-theme` layer, above its `astryx-base` defaults. They
 * apply without building a theme; `sanity.theme.ts` carries the same values for `<Theme>`.
 */
export function astryxCss(theme: ResolvedTheme, seed: AstryxSeed): string {
  const declarations = resolveAstryx(theme, seed)
    .map(([name, pair]) => `    ${name}: ${lightDark(pair.light, pair.dark)};`)
    .join('\n')
  return `/* ${header(seed)} */
@layer reset, astryx-base, astryx-theme;

@layer astryx-theme {
  :root,
  [${seed.themeAttribute}='sanity'] {
${declarations}
  }
}
`
}

/** A `defineTheme()` source: pass it to `<Theme>`, or build it with `astryx theme build`. */
export function astryxThemeSource(theme: ResolvedTheme, seed: AstryxSeed): string {
  const tokens = resolveAstryx(theme, seed)
    .map(([name, pair]) =>
      pair.light === pair.dark
        ? `    ${JSON.stringify(name)}: ${JSON.stringify(pair.light)},`
        : `    ${JSON.stringify(name)}: [${JSON.stringify(pair.light)}, ${JSON.stringify(pair.dark)}],`,
    )
    .join('\n')
  const family = (path: string) => {
    const [first, ...rest] = theme.byPath.get(path)!.light.split(', ')
    return `{family: ${JSON.stringify(first.replace(/^"|"$/g, ''))}, fallbacks: ${JSON.stringify(rest.join(', '))}}`
  }
  return `// ${header(seed)}
import {defineTheme} from '@astryxdesign/core/theme'

export const ASTRYX_VERSION = ${JSON.stringify(seed.source.version)}

export const sanityTheme = defineTheme({
  name: 'sanity',
  typography: {
    body: ${family('font.family.sans')},
    heading: ${family('font.family.sans')},
    code: ${family('font.family.mono')},
  },
  tokens: {
${tokens}
  },
})
`
}
