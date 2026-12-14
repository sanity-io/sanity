import {type ResolvedTheme} from '../tokens.ts'
import {GENERATED_NOTE, sanityDeclarations} from './css.ts'

export interface Ui5Seed {
  source: {ui5: {package: string; version: string}}
  cssRoot: Record<string, string>
  cssTones: Record<string, Record<string, string>>
}

/** v5 tone class → theme surface tone. v5 has no primary tone: the accent reaches it through brand, focus and active. */
const TONES: Record<string, string> = {
  default: 'default',
  neutral: 'default',
  suggest: 'suggest',
  positive: 'positive',
  caution: 'caution',
  critical: 'critical',
}

function toneVars(tone: string, keepBackdrop: boolean): Record<string, string> {
  return {
    ...(keepBackdrop
      ? {}
      : {
          '--sui-background-low': `color.surface.${tone}.bg`,
          '--sui-background-high': `color.surface.${tone}.muted-bg`,
          '--sui-background-high-emphasized': `color.solid.${tone}.enabled.bg`,
          '--sui-background-low-emphasized': `color.solid.${tone}.hovered.bg`,
        }),
    '--sui-separator-high': `color.surface.${tone}.border`,
    '--sui-foreground-high': `color.surface.${tone}.fg`,
    '--sui-foreground-low': `color.surface.${tone}.muted-fg`,
    '--sui-foreground-low-emphasized': `color.solid.${tone}.enabled.fg`,
  }
}

/** `<weight> <size>/<line-height> var(--sui-sans|mono)`: v5's font shorthands with v4's scale. */
function fontShorthands(theme: ResolvedTheme, prefix: string, role: string, family: string) {
  const out: Record<string, string> = {}
  const weight = theme.byPath.get(`font.${role}.weight.regular`)!.light
  for (let size = 0; theme.byPath.has(`font.${role}.${size}.font-size`); size++) {
    const fontSize = theme.byPath.get(`font.${role}.${size}.font-size`)!.light
    const lineHeight = theme.byPath.get(`font.${role}.${size}.line-height`)!.light
    out[`--sui-${prefix}-${size}`] = `${weight} ${fontSize}/${lineHeight} var(${family})`
  }
  return out
}

/**
 * Overrides for `@sanity/ui` 5's variables. v5 layers only its reset, so its component styles are
 * unlayered: import this file after `ui5/styles.css` (`@sanity/ui/styles.css`). It also declares every
 * `--sanity-*` variable, for the studio's own styles.
 */
export function ui5Css(theme: ResolvedTheme, seed: Ui5Seed): string {
  const get = (path: string) => {
    const token = theme.byPath.get(path)
    if (!token) throw new Error(`ui5 mapping references unknown token ${path}`)
    return token.css
  }
  const known = new Set([
    ...Object.keys(seed.cssRoot),
    ...Object.values(seed.cssTones).flatMap((decls) => Object.keys(decls)),
  ])
  const decl = (name: string, value: string) => {
    if (!known.has(name)) throw new Error(`${name} is not a ${seed.source.ui5.version} variable`)
    return `  ${name}: ${value};`
  }

  const root: Record<string, string> = {}
  for (let i = 0; theme.byPath.has(`radius.${i}`); i++)
    root[`--sui-radius-${i}`] = get(`radius.${i}`)
  for (let i = 0; theme.byPath.has(`space.${i}`); i++) root[`--sui-space-${i}`] = get(`space.${i}`)
  for (let i = 0; theme.byPath.has(`container.${i}`); i++) {
    root[`--sui-container-${i}`] = get(`container.${i}`)
  }
  for (const w of ['regular', 'medium', 'semibold', 'bold'])
    root[`--sui-${w}`] = get(`font.text.weight.${w}`)
  Object.assign(
    root,
    {'--sui-sans': get('font.family.sans'), '--sui-mono': get('font.family.mono')},
    fontShorthands(theme, 'body', 'text', '--sui-sans'),
    fontShorthands(theme, 'heading', 'heading', '--sui-sans'),
    fontShorthands(theme, 'eyebrow', 'label', '--sui-sans'),
    fontShorthands(theme, 'code', 'code', '--sui-mono'),
    {
      '--sui-black': get('palette.black'),
      '--sui-white': get('palette.white'),
      '--sui-backdrop': get('color.surface.default.bg'),
      '--sui-brand-background': get('brand.accent.base'),
      '--sui-brand-foreground': get('color.solid.primary.enabled.fg'),
      '--sui-focus-outline': `${get('focus-ring.width')} solid ${get('color.focus-ring')}`,
      '--sui-focus-offset': get('focus-ring.offset'),
      '--sui-active-background-normal': get('color.selectable.default.hovered.bg'),
      '--sui-active-foreground-normal': get('color.selectable.default.hovered.fg'),
      '--sui-active-background-emphasized': get('color.selectable.primary.selected.bg'),
      '--sui-active-foreground-emphasized': get('color.selectable.primary.selected.fg'),
      '--sui-error-background-emphasized': get('color.solid.critical.enabled.bg'),
      '--sui-error-foreground': get('color.surface.critical.fg'),
      '--sui-error-separator': get('color.input.invalid.enabled.border'),
      '--sui-shadow-outline-color': get('color.shadow.outline'),
      '--sui-shadow-umbra-color': get('color.shadow.umbra'),
      '--sui-shadow-penumbra-color': get('color.shadow.penumbra'),
      '--sui-shadow-ambient-color': get('color.shadow.ambient'),
    },
  )
  for (let i = 1; theme.byPath.has(`elevation.${i}`); i++)
    root[`--sui-shadow-${i}`] = get(`elevation.${i}`)
  for (const [name, path] of Object.entries(toneVars('default', false))) root[name] = get(path)

  const tones = Object.entries(TONES).map(([cls, tone]) => {
    const vars = Object.entries(toneVars(tone, cls === 'default'))
      .map(([name, path]) => decl(name, get(path)))
      .join('\n')
    return `.sui-tone-${cls} {\n${vars}\n}`
  })

  return `/* ${GENERATED_NOTE} For ${seed.source.ui5.package} ${seed.source.ui5.version}: import after its styles.css. */
:root {
${sanityDeclarations(theme)}
${Object.entries(root)
  .map(([name, value]) => decl(name, value))
  .join('\n')}
}

${tones.join('\n\n')}
`
}
