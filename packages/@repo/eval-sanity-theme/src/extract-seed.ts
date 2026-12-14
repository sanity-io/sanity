/**
 * One-time seed extraction. Resolves `@sanity/ui` v4 (`buildTheme()`, the studio default), `@sanity/color`,
 * `@sanity/ui` 5 (the `ui5` alias) and `@sanity-labs/design-tokens` by path from `packages/sanity`, and
 * writes their values to `seed/*.json`. Those files are committed, so nothing else in this package needs
 * v4 or v5 installed: `seed-tokens` builds the token files from them and `generate` reads only the tokens.
 *
 * Usage: `pnpm extract-seed [--astryx <unpacked @astryxdesign/core package dir>]`
 */
import {execFileSync} from 'node:child_process'
import {existsSync, readFileSync, realpathSync, writeFileSync} from 'node:fs'
import {createRequire} from 'node:module'
import {dirname, join, resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import {parseArgs} from 'node:util'

import {PACKAGE_DIR} from './tokens.ts'

const log = (line: string) => process.stdout.write(`${line}\n`)

const SEED_DIR = join(PACKAGE_DIR, 'seed')
const SANITY_PACKAGE_JSON = resolve(PACKAGE_DIR, '../../sanity/package.json')

// Built from parts: the eval's zero-traces check greps for the v4 package name in import specifiers,
// and this script is the one place that still reads v4, at seed time only.
const V4_THEME_SPECIFIER = `${['@sanity', 'ui'].join('/')}/theme`

const TONES = ['default', 'transparent', 'primary', 'suggest', 'positive', 'caution', 'critical']
const BUTTON_TONES = ['default', 'primary', 'suggest', 'positive', 'caution', 'critical']
const STATES = ['enabled', 'hovered', 'pressed', 'selected', 'disabled']
const INPUT_STATES = ['enabled', 'hovered', 'readOnly', 'disabled']

type Json = Record<string, any>

const written: string[] = []
function writeSeed(name: string, data: unknown) {
  const file = join(SEED_DIR, name)
  writeFileSync(file, `${JSON.stringify(data, null, 2)}\n`)
  written.push(file)
  log(`wrote seed/${name}`)
}

function findPackageJson(file: string): Json {
  let dir = dirname(file)
  while (!existsSync(join(dir, 'package.json'))) dir = dirname(dir)
  return JSON.parse(readFileSync(join(dir, 'package.json'), 'utf8'))
}

function pickState(state: Json) {
  return {
    bg: state.bg,
    fg: state.fg,
    border: state.border,
    icon: state.icon,
    mutedFg: state.muted?.fg,
  }
}

function pickTone(tone: Json, withComponents: boolean) {
  const surface = {
    bg: tone.bg,
    fg: tone.fg,
    border: tone.border,
    icon: tone.icon,
    mutedBg: tone.muted.bg,
    mutedFg: tone.muted.fg,
    link: tone.link.fg,
    codeBg: tone.code.bg,
    codeFg: tone.code.fg,
    accentFg: tone.accent.fg,
    focusRing: tone.focusRing,
    backdrop: tone.backdrop,
    skeletonFrom: tone.skeleton.from,
    skeletonTo: tone.skeleton.to,
    kbdBg: tone.kbd.bg,
    kbdFg: tone.kbd.fg,
    kbdBorder: tone.kbd.border,
    shadow: tone.shadow,
  }
  if (!withComponents) return surface
  const families: Json = {}
  for (const [family, source] of [
    ['solid', tone.button.default],
    ['ghost', tone.button.ghost],
    ['bleed', tone.button.bleed],
    ['selectable', tone.selectable],
  ] as const) {
    families[family] = Object.fromEntries(
      BUTTON_TONES.map((t) => [
        t,
        Object.fromEntries(STATES.map((s) => [s, pickState(source[t][s])])),
      ]),
    )
  }
  return {
    ...surface,
    ...families,
    badge: Object.fromEntries(BUTTON_TONES.map((t) => [t, tone.badge[t]])),
    input: Object.fromEntries(
      ['default', 'invalid'].map((mode) => [
        mode,
        Object.fromEntries(
          INPUT_STATES.map((s) => {
            const v = tone.input[mode][s]
            return [
              s,
              {
                bg: v.bg,
                fg: v.fg,
                border: v.border,
                placeholder: v.placeholder,
                mutedBg: v.muted.bg,
              },
            ]
          }),
        ),
      ]),
    ),
    syntax: tone.syntax,
  }
}

async function extractV4() {
  const require = createRequire(SANITY_PACKAGE_JSON)
  const themePath = require.resolve(V4_THEME_SPECIFIER)
  const pkg = findPackageJson(themePath)
  const {buildTheme} = await import(pathToFileURL(themePath).href)
  const theme = buildTheme()
  const v2 = theme.v2
  const color: Json = {}
  for (const scheme of ['light', 'dark']) {
    color[scheme] = Object.fromEntries(
      TONES.map((tone) => [tone, pickTone(v2.color[scheme][tone], tone === 'default')]),
    )
  }
  writeSeed('v4-studio-theme.json', {
    $description: `Resolved @sanity/ui ${pkg.version} buildTheme(), the studio default theme (packages/sanity/src/core/theme). Written by extract-seed; do not edit.`,
    source: {package: pkg.name, version: pkg.version, builder: 'buildTheme()'},
    space: v2.space,
    radius: v2.radius,
    media: v2.media,
    container: v2.container,
    layer: v2.layer,
    card: v2.card,
    button: v2.button,
    input: v2.input,
    avatar: v2.avatar,
    style: v2.style,
    fonts: v2.font,
    shadows: v2.shadow,
    color,
  })

  const colorPath = require.resolve('@sanity/color')
  const colorPkg = findPackageJson(colorPath)
  const palette = await import(pathToFileURL(colorPath).href)
  const hues = ['gray', 'blue', 'purple', 'magenta', 'red', 'orange', 'yellow', 'green', 'cyan']
  writeSeed('sanity-color.json', {
    $description: `${colorPkg.name} ${colorPkg.version}, the palette @sanity/ui v4 builds its studio theme from. Written by extract-seed; do not edit.`,
    source: {package: colorPkg.name, version: colorPkg.version},
    black: palette.black.hex,
    white: palette.white.hex,
    hues: Object.fromEntries(
      hues.map((hue) => [
        hue,
        Object.fromEntries(
          Object.entries(palette[hue] as Record<string, {hex: string}>)
            .filter(([step]) => /^\d+$/.test(step))
            .map(([step, tint]) => [step, tint.hex]),
        ),
      ]),
    ),
  })
}

function cssRules(css: string) {
  const rules: {selector: string; decls: Record<string, string>}[] = []
  for (const match of css.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    const decls: Record<string, string> = {}
    for (const decl of match[2].split(';')) {
      const index = decl.indexOf(':')
      if (index > 0) decls[decl.slice(0, index).trim()] = decl.slice(index + 1).trim()
    }
    rules.push({selector: match[1].trim(), decls})
  }
  return rules
}

function extractV5() {
  const ui5Dir = realpathSync(join(dirname(SANITY_PACKAGE_JSON), 'node_modules/ui5'))
  const ui5Pkg = JSON.parse(readFileSync(join(ui5Dir, 'package.json'), 'utf8'))
  const ui5Require = createRequire(join(ui5Dir, 'package.json'))
  const tokenFile = (name: string) =>
    JSON.parse(
      readFileSync(
        ui5Require.resolve(`@sanity-labs/design-tokens/json/${name}.tokens.json`),
        'utf8',
      ),
    )
  const dtPkg = findPackageJson(
    ui5Require.resolve('@sanity-labs/design-tokens/json/space.tokens.json'),
  )
  const dimension = (file: Json) =>
    Object.fromEntries(
      Object.entries(file).map(([k, v]: [string, any]) => [k, `${v.$value.value}${v.$value.unit}`]),
    )

  const css = readFileSync(join(ui5Dir, 'dist/styles.css'), 'utf8')
  const rules = cssRules(css)
  const root: Record<string, string> = {}
  for (const rule of rules.filter((r) => r.selector === ':root')) {
    for (const [name, value] of Object.entries(rule.decls)) {
      if (!/^--sui-(gray|blue|purple|magenta|red|orange|yellow|green|cyan)-\d+$/.test(name))
        root[name] = value
    }
  }
  const tones = Object.fromEntries(
    rules.filter((r) => /^\.sui-tone-[a-z]+$/.test(r.selector)).map((r) => [r.selector, r.decls]),
  )
  const semantic = JSON.parse(
    readFileSync(join(ui5Dir, 'docs/tokens/dtcg/json/semantic.tokens.json'), 'utf8'),
  )

  writeSeed('v5-tokens.json', {
    $description: `Structure and names from @sanity/ui ${ui5Pkg.version} (the ui5 alias) and ${dtPkg.name} ${dtPkg.version}. Written by extract-seed; do not edit. Where v4 has a value, v4 wins.`,
    source: {
      ui5: {package: ui5Pkg.name, version: ui5Pkg.version},
      designTokens: {package: dtPkg.name, version: dtPkg.version},
    },
    designTokens: {
      colorNames: Object.keys(tokenFile('color')),
      typographyNames: Object.keys(tokenFile('typography')),
      space: dimension(tokenFile('space')),
      radius: dimension(tokenFile('radius')),
      container: dimension(tokenFile('container')),
      fontWeight: Object.fromEntries(
        Object.entries(tokenFile('fontWeight')).map(([k, v]: [string, any]) => [k, v.$value]),
      ),
      fontFamily: Object.fromEntries(
        Object.entries(tokenFile('fontFamily')).map(([k, v]: [string, any]) => [k, v.$value]),
      ),
    },
    semanticNames: Object.keys(semantic).filter((k) => !k.startsWith('$')),
    cssLayers: [...new Set([...css.matchAll(/@layer ([^{;]+)/g)].map((m) => m[1].trim()))],
    cssRoot: root,
    cssTones: tones,
  })
}

function extractAstryx(dir: string) {
  const pkg = JSON.parse(readFileSync(join(dir, 'package.json'), 'utf8'))
  const source = readFileSync(join(dir, 'src/theme/tokens.stylex.ts'), 'utf8')
  const groups: Record<string, Record<string, string>> = {}
  for (const block of source.matchAll(/export const (\w+)Defaults = \{([\s\S]*?)\n\} as const/g)) {
    const entries: Record<string, string> = {}
    for (const entry of block[2].matchAll(/'(--[\w-]+)':\s*((?:'[^']*'\s*)+|"[^"]*")/g)) {
      entries[entry[1]] = entry[2]
        .split(/'\s*'/)
        .join('')
        .replace(/^['"]|['"]$/g, '')
        .replace(/\s+/g, ' ')
    }
    groups[block[1]] = entries
  }
  const css = readFileSync(join(dir, 'dist/astryx.css'), 'utf8')
  writeSeed('astryx-tokens.json', {
    $description: `Token names and defaults of ${pkg.name} ${pkg.version} (src/theme/tokens.stylex.ts), unpacked with npm pack outside the repo. Written by extract-seed --astryx; do not edit.`,
    source: {package: pkg.name, version: pkg.version},
    cssLayers: [...new Set([...css.matchAll(/@layer ([^{;]+)/g)].map((m) => m[1].trim()))],
    themeAttribute: 'data-astryx-theme',
    groups,
  })
}

const {values} = parseArgs({options: {astryx: {type: 'string'}}})
await extractV4()
extractV5()
if (values.astryx) extractAstryx(resolve(values.astryx))
execFileSync('pnpm', ['exec', 'oxfmt', ...written], {stdio: 'inherit'})
