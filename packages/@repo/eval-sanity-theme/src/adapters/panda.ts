import {type ResolvedTheme, type ResolvedToken} from '../tokens.ts'
import {GENERATED_NOTE} from './css.ts'

const FONT_SIZE_KEYS: Record<string, string> = {
  'font-size': 'fontSizes',
  'line-height': 'lineHeights',
  'letter-spacing': 'letterSpacings',
}

/**
 * Where a token lives in Panda's theme: `color.surface.default.bg` → `colors.surface.default.bg`.
 * Pass the result to `token()` / `token.var()`: with `hash: true` the CSS variable names are hashed.
 */
export function pandaTokenPath(path: string): string {
  const parts = path.split('.')
  const rest = (n: number) => parts.slice(n).join('.')
  switch (parts[0]) {
    case 'palette':
    case 'brand':
      return `colors.${path}`
    case 'color':
      return `colors.${rest(1)}`
    case 'space':
      return `spacing.${rest(1)}`
    case 'radius':
      return `radii.${rest(1)}`
    case 'elevation':
      return `shadows.${path}`
    case 'layer':
      return `zIndex.${rest(1)}`
    case 'motion':
      return `${parts[1] === 'duration' ? 'durations' : 'easings'}.${rest(2)}`
    case 'size':
    case 'media':
    case 'container':
      return `sizes.${path}`
    case 'font': {
      if (parts[1] === 'family') return `fonts.${rest(2)}`
      if (parts[2] === 'weight') return `fontWeights.${parts[1]}.${rest(3)}`
      const category = FONT_SIZE_KEYS[parts[3]]
      return category ? `${category}.${parts[1]}.${parts[2]}` : `sizes.${path}`
    }
    default: {
      if (parts.at(-1) === 'font-weight') return `fontWeights.${path}`
      return /padding|gap|offset/.test(parts.at(-1)!) ? `spacing.${path}` : `sizes.${path}`
    }
  }
}

function setPath(target: Record<string, any>, path: string, value: unknown) {
  const parts = path.split('.')
  let node = target
  for (const part of parts.slice(0, -1)) node = node[part] ??= {}
  const leaf = parts.at(-1)!
  if (leaf in node) throw new Error(`Panda token path collision at ${path}`)
  node[leaf] = value
}

function isConditional(token: ResolvedToken) {
  return (token.type === 'color' || token.type === 'shadow') && token.light !== token.dark
}

/**
 * A Panda preset: primitives and scheme-independent values under `tokens`, scheme-dependent colours and
 * shadows under `semanticTokens` as `{base: 'light-dark(…)', _light, _dark}`. `base` follows the
 * studio's `color-scheme`; `_light` / `_dark` force a side under `[data-scheme]`. Merge it into
 * `packages/sanity/panda.config.ts` with `presets: [sanityThemePreset]`.
 */
export function pandaPreset(theme: ResolvedTheme): string {
  const tokens: Record<string, any> = {}
  const semanticTokens: Record<string, any> = {}
  for (const token of theme.tokens) {
    const location = pandaTokenPath(token.path)
    if (token.layer === 'semantic' && (token.type === 'color' || token.type === 'shadow')) {
      setPath(
        semanticTokens,
        location,
        isConditional(token)
          ? {value: {base: token.css, _light: token.light, _dark: token.dark}}
          : {value: token.light},
      )
    } else {
      setPath(tokens, location, {value: token.light})
    }
  }
  const preset = {
    name: '@repo/eval-sanity-theme',
    conditions: {extend: {light: '[data-scheme=light] &', dark: '[data-scheme=dark] &'}},
    theme: {extend: {tokens, semanticTokens}},
  }
  return `// ${GENERATED_NOTE}
// Import-free so the base type-checks it without @pandacss/dev; it is a valid \`definePreset()\` input.

export const sanityThemePreset = ${JSON.stringify(preset, null, 2)}
`
}

export function pandaTokenPathsModule(theme: ResolvedTheme): string {
  const entries = theme.tokens.map(
    (t) => `  ${JSON.stringify(t.path)}: ${JSON.stringify(pandaTokenPath(t.path))},`,
  )
  return `// ${GENERATED_NOTE}
// Theme token path → Panda token path, for \`token.var()\` in browser code without loading the preset.

export const pandaTokenPaths: Record<string, string> = {
${entries.join('\n')}
}

export function pandaTokenPath(path: string): string {
  const location = pandaTokenPaths[path]
  if (!location) throw new Error(\`Unknown theme token \${path}\`)
  return location
}
`
}
