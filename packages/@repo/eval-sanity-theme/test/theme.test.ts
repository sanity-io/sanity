import {readFileSync} from 'node:fs'
import {join} from 'node:path'

import {describe, expect, test} from 'vitest'

import {sanityThemePreset} from '../generated/panda/preset.ts'
import {astryxNames, ASTRYX_MAP, type AstryxSeed} from '../src/adapters/astryx.ts'
import {pandaTokenPath} from '../src/adapters/panda.ts'
import {normalizeHex} from '../src/color.ts'
import {accentPairs, checkContrast} from '../src/contrast.ts'
import {GENERATED_DIR, resolvedJson} from '../src/generate.ts'
import {
  cssVarName,
  EXT,
  LAYERS,
  PACKAGE_DIR,
  readTokenFiles,
  resolveTheme,
  SCHEMES,
  TOKEN_FILES,
  type TokenTree,
} from '../src/tokens.ts'

const theme = resolveTheme()
const generated = (file: string) => readFileSync(join(GENERATED_DIR, file), 'utf8')
const semantic = theme.tokens.filter((t) => t.layer === 'semantic')
const ACCENT_PATH = 'brand.accent.base'
const accent = theme.byPath.get(ACCENT_PATH)!.light

function cssDeclarations(css: string): Map<string, string> {
  return new Map(
    [...css.matchAll(/(--sanity-[\w-]+):\s*([^;]+);/g)].map((m) => [m[1], normalizeCss(m[2])]),
  )
}

describe('adapters', () => {
  test('the theme has primitive, semantic and component tokens, each with a light and a dark value', () => {
    for (const layer of LAYERS) expect(theme.tokens.some((t) => t.layer === layer)).toBe(true)
    for (const token of theme.tokens) {
      expect(token.light, token.path).toBeTruthy()
      expect(token.dark, token.path).toBeTruthy()
    }
  })

  test.each(['css/sanity-theme.css', 'ui5/sanity-theme.css'])(
    '%s declares every token with its current value',
    (file) => {
      const declarations = cssDeclarations(generated(file))
      for (const token of theme.tokens) {
        expect(declarations.get(cssVarName(token.path)), token.path).toBe(normalizeCss(token.css))
      }
    },
  )

  test.each(['stylex/tokens.stylex.ts', 'astryx/tokens.stylex.ts'])(
    '%s defines a variable for every token with its current value',
    (file) => {
      const vars = stylexVars(generated(file))
      for (const token of theme.tokens) {
        expect(vars.get(cssVarName(token.path)), token.path).toBe(token.css)
      }
    },
  )

  test('the Panda preset has every token; scheme-dependent ones are semantic tokens with _light and _dark', () => {
    const {tokens, semanticTokens} = sanityThemePreset.theme.extend
    const at = (tree: Record<string, any>, path: string) =>
      path.split('.').reduce<any>((node, key) => node?.[key], tree)
    for (const token of theme.tokens) {
      const location = pandaTokenPath(token.path)
      const isSemantic =
        token.layer === 'semantic' && (token.type === 'color' || token.type === 'shadow')
      const entry = at(isSemantic ? semanticTokens : tokens, location)
      expect(entry, token.path).toBeDefined()
      if (token.light === token.dark) {
        expect(entry.value, token.path).toBe(token.light)
      } else {
        expect(entry.value, token.path).toEqual({
          base: token.css,
          _light: token.light,
          _dark: token.dark,
        })
      }
    }
  })

  test('every semantic token reaches all four stacks', () => {
    const stylex = generated('stylex/tokens.stylex.ts')
    const astryx = generated('astryx/tokens.stylex.ts')
    const ui5 = cssDeclarations(generated('ui5/sanity-theme.css'))
    const plain = cssDeclarations(generated('css/sanity-theme.css'))
    const pandaPaths = generated('panda/token-paths.ts')
    for (const token of semantic) {
      const name = cssVarName(token.path)
      expect(plain.has(name), token.path).toBe(true)
      expect(ui5.has(name), token.path).toBe(true)
      expect(stylex.includes(`'${name}'`), token.path).toBe(true)
      expect(astryx.includes(`'${name}'`), token.path).toBe(true)
      expect(pandaPaths.includes(`'${token.path}'`), token.path).toBe(true)
    }
  })

  test('the Astryx overrides use only token names of the mapped Astryx version, and declare each one', () => {
    const seed: AstryxSeed = JSON.parse(
      readFileSync(join(PACKAGE_DIR, 'seed/astryx-tokens.json'), 'utf8'),
    )
    const names = astryxNames(seed)
    const css = generated('astryx/overrides.css')
    const themeSource = generated('astryx/sanity.theme.ts')
    expect(themeSource).toContain(`ASTRYX_VERSION = '${seed.source.version}'`)
    for (const name of Object.keys(ASTRYX_MAP)) {
      expect(names.has(name), name).toBe(true)
      expect(css, name).toContain(`${name}:`)
      expect(themeSource, name).toContain(`'${name}'`)
    }
  })

  test('resolved.json matches the token files', () => {
    const resolved = JSON.parse(generated('resolved.json'))
    expect(resolved).toEqual(resolvedJson(theme))
    expect(resolved.version).toBe(1)
    expect(Object.keys(resolved.light)).toHaveLength(theme.tokens.length)
    expect(Object.keys(resolved.dark)).toHaveLength(theme.tokens.length)
    for (const scheme of SCHEMES) {
      for (const token of theme.tokens.filter((t) => t.type === 'dimension')) {
        expect(resolved[scheme][token.path], token.path).toMatch(/^-?[\d.]+px$/)
      }
      for (const token of theme.tokens.filter((t) => t.type === 'color')) {
        expect(resolved[scheme][token.path], token.path).toMatch(/^#[0-9a-f]{6}([0-9a-f]{2})?$/)
      }
    }
  })
})

describe('accent', () => {
  test('appears in exactly one source token', () => {
    const files = Object.values(TOKEN_FILES).map((file) =>
      readFileSync(join(PACKAGE_DIR, 'tokens', file), 'utf8'),
    )
    const literal = accent.replace('#', '')
    expect(files.join('\n').match(new RegExp(literal, 'gi'))).toHaveLength(1)

    const holders: string[] = []
    const visit = (node: unknown, path: string[]) => {
      if (Array.isArray(node)) {
        node.forEach((child) => visit(child, path))
      } else if (node && typeof node === 'object') {
        const record = node as Record<string, unknown>
        if (typeof record.hex === 'string' && normalizeHex(record.hex) === accent)
          holders.push(path.join('.'))
        for (const [key, child] of Object.entries(record))
          visit(child, key.startsWith('$') ? path : [...path, key])
      }
    }
    for (const tree of Object.values(readTokenFiles())) visit(tree, [])
    expect(holders).toEqual([ACCENT_PATH])
  })

  test('changing the source token re-derives the ramp, the primary tone and the focus ring', () => {
    const trees = readTokenFiles()
    const edited = structuredClone(trees)
    const base = (edited.primitive.brand as TokenTree).accent as Record<string, {$value: unknown}>
    base.base.$value = {colorSpace: 'srgb', components: [0, 0.4, 0.8], hex: '#0066cc'}
    const next = resolveTheme(edited)
    expect(next.byPath.get('palette.accent.500')!.light).toBe('#0066cc')
    expect(next.byPath.get('color.solid.primary.enabled.bg')!.light).toBe('#0066cc')
    expect(next.byPath.get('color.focus-ring')!.light).toBe('#0066cc')
    expect(next.byPath.get('palette.accent.700')!.light).not.toBe(
      theme.byPath.get('palette.accent.700')!.light,
    )
  })

  test('the ramp is declared once, as an extension of its group', () => {
    const palette = readTokenFiles().primitive.palette as Record<string, any>
    expect(palette.accent.$extensions[EXT].oklchRamp.seed).toBe(`{${ACCENT_PATH}}`)
  })
})

describe('WCAG 2.2 AA', () => {
  test('every pair the accent touches passes in both schemes', () => {
    const results = checkContrast(theme, accentPairs())
    expect(results.length).toBeGreaterThan(200)
    const failures = results
      .filter((r) => !r.pass)
      .map((r) => `${r.scheme}: ${r.fg} on ${r.bg} is ${r.ratio.toFixed(2)}, needs ${r.min}`)
    expect(failures).toEqual([])
  })

  test('the accent itself is never a text colour', () => {
    const textRoles = /\.(fg|muted-fg|link|code-fg|placeholder|accent-fg|kbd-fg)$/
    for (const token of semantic.filter((t) => textRoles.test(t.path))) {
      for (const scheme of SCHEMES)
        expect(token[scheme], `${token.path} (${scheme})`).not.toBe(accent)
    }
  })
})

/** oxfmt rewrites quotes and wraps long values in the generated stylesheets. */
function normalizeCss(value: string): string {
  return value.replaceAll("'", '"').replace(/\s+/g, ' ').trim()
}

function stylexVars(source: string): Map<string, string> {
  const entries = source.matchAll(/'(--sanity-[\w-]+)':\s*(?:'([^'\\]*)'|("(?:[^"\\]|\\.)*"))/g)
  return new Map([...entries].map((m) => [m[1], m[2] ?? (JSON.parse(m[3]) as string)]))
}
