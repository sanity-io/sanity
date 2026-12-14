/**
 * Turns the committed token files into every adapter under `generated/`. Needs neither v4 nor v5:
 * it reads only `tokens/*.tokens.json` (and, for names, the committed seeds).
 *
 * Usage: `pnpm generate`
 */
import {execFileSync} from 'node:child_process'
import {mkdirSync, readFileSync, writeFileSync} from 'node:fs'
import {dirname, join} from 'node:path'

import {astryxCss, astryxThemeSource, type AstryxSeed} from './adapters/astryx.ts'
import {fontsCss, GENERATED_NOTE, plainCss} from './adapters/css.ts'
import {pandaPreset, pandaTokenPathsModule} from './adapters/panda.ts'
import {stylexTokens} from './adapters/stylex.ts'
import {ui5Css, type Ui5Seed} from './adapters/ui5.ts'
import {swatchHtml} from './swatchHtml.tsx'
import {PACKAGE_DIR, resolveTheme, SCHEMES, type ResolvedTheme} from './tokens.ts'

export const GENERATED_DIR = join(PACKAGE_DIR, 'generated')

const seed = <T>(name: string): T =>
  JSON.parse(readFileSync(join(PACKAGE_DIR, 'seed', name), 'utf8')) as T

export function resolvedJson(theme: ResolvedTheme) {
  const byScheme = Object.fromEntries(
    SCHEMES.map((scheme) => [
      scheme,
      Object.fromEntries(theme.tokens.map((t) => [t.path, t[scheme]])),
    ]),
  )
  return {
    version: 1,
    accent: theme.byPath.get('brand.accent.base')!.light.toUpperCase(),
    light: byScheme.light,
    dark: byScheme.dark,
  }
}

function tokenPathsModule(theme: ResolvedTheme): string {
  return `// ${GENERATED_NOTE}

export const TOKEN_PATHS = ${JSON.stringify(
    theme.tokens.map((t) => t.path),
    null,
    2,
  )} as const

export type SanityTokenPath = (typeof TOKEN_PATHS)[number]
`
}

/** Every generated file, relative to `generated/`. */
export function generateFiles(theme = resolveTheme()): Record<string, string> {
  const astryxSeed = seed<AstryxSeed>('astryx-tokens.json')
  const ui5Seed = seed<Ui5Seed>('v5-tokens.json')
  const stylex = stylexTokens(theme)
  return {
    'resolved.json': `${JSON.stringify(resolvedJson(theme), null, 2)}\n`,
    'token-paths.ts': tokenPathsModule(theme),
    'css/sanity-theme.css': plainCss(theme),
    'css/fonts.css': fontsCss(),
    'stylex/tokens.stylex.ts': stylex,
    'astryx/overrides.css': astryxCss(theme, astryxSeed),
    'astryx/sanity.theme.ts': astryxThemeSource(theme, astryxSeed),
    'astryx/tokens.stylex.ts': stylex,
    'panda/preset.ts': pandaPreset(theme),
    'panda/token-paths.ts': pandaTokenPathsModule(theme),
    'ui5/sanity-theme.css': ui5Css(theme, ui5Seed),
    'swatch/index.html': swatchHtml(theme),
  }
}

if (import.meta.main) {
  const files = generateFiles()
  const written = Object.entries(files).map(([name, contents]) => {
    const file = join(GENERATED_DIR, name)
    mkdirSync(dirname(file), {recursive: true})
    writeFileSync(file, contents)
    return file
  })
  execFileSync('pnpm', ['exec', 'oxfmt', ...written], {stdio: 'inherit'})
  process.stdout.write(`wrote ${written.length} files to generated/\n`)
}
