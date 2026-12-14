// @vitest-environment node
import {execFileSync} from 'node:child_process'
import {existsSync, mkdtempSync, readdirSync, readFileSync, rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import path from 'node:path'

import {afterAll, describe, expect, test} from 'vitest'

import {bundledFonts, collectThemeFonts} from '../bundledFonts'

const PACKAGE_DIR = path.resolve(import.meta.dirname, '../..')
const FAMILIES = ['Inter Variable', 'IBM Plex Mono']

function fontFileOf(css: string): string[] {
  return [...css.matchAll(/url\(\.\/fonts\/([^)]+)\)/g)].map(([, name]) => name)
}

describe('bundledFonts', () => {
  test('reads the Inter and IBM Plex Mono faces of the theme, woff2 only', () => {
    const {fontFaces, fonts} = collectThemeFonts()

    for (const family of FAMILIES) expect(fontFaces).toContain(`font-family: '${family}'`)
    expect(fonts.size).toBeGreaterThan(0)
    expect(new Set(fontFileOf(fontFaces))).toEqual(new Set(fonts.keys()))
    expect([...fonts.keys()].every((name) => name.endsWith('.woff2'))).toBe(true)
    expect(fontFaces).not.toMatch(/\.woff[^2]/)
  })

  test('prepends the faces to the stylesheet it is given and emits the files they reference', () => {
    const plugin = bundledFonts('index.css')
    const emitted: {fileName: string}[] = []
    const bundle = {'index.css': {type: 'asset', source: '.a{color:red}'}}
    const context = {
      emitFile: (file: {fileName: string}) => emitted.push(file),
      error: (message: string) => {
        throw new Error(message)
      },
    }
    // oxlint-disable-next-line typescript/no-explicit-any -- a plugin context with the two functions the hook uses
    const hooks = plugin as any
    hooks.buildStart.call(context)
    hooks.generateBundle.call(context, {}, bundle)

    const source = String(bundle['index.css'].source)
    expect(source.endsWith('.a{color:red}')).toBe(true)
    for (const family of FAMILIES) expect(source).toContain(`font-family: '${family}'`)
    expect(new Set(emitted.map(({fileName}) => fileName))).toEqual(
      new Set(fontFileOf(source).map((name) => `fonts/${name}`)),
    )
    expect(() => hooks.generateBundle.call(context, {}, {})).toThrow(
      /index\.css is not in the bundle/,
    )
  })
})

describe('the CDN bundle', () => {
  const outDir = mkdtempSync(path.join(tmpdir(), 'sanity-bundle-fonts-'))
  afterAll(() => rmSync(outDir, {recursive: true, force: true}))

  test(
    'ships the faces of both families in its stylesheet, with the woff2 files they reference',
    {timeout: 180_000},
    () => {
      execFileSync(
        path.join(PACKAGE_DIR, 'node_modules/.bin/vite'),
        [
          'build',
          '--configLoader',
          'runner',
          '--config',
          path.join(import.meta.dirname, '__fixtures__/bundleToTmp.config.ts'),
          '--logLevel',
          'error',
        ],
        {cwd: PACKAGE_DIR, env: {...process.env, BUNDLE_OUT_DIR: outDir}, stdio: 'pipe'},
      )

      const css = readFileSync(path.join(outDir, 'index.css'), 'utf8')
      for (const family of FAMILIES) expect(css).toContain(`font-family: '${family}'`)

      const referenced = new Set(fontFileOf(css))
      expect(referenced.size).toBeGreaterThan(0)
      const emitted = new Set(readdirSync(path.join(outDir, 'fonts')))
      for (const name of referenced) {
        expect(emitted.has(name), `${name} is referenced by index.css but not emitted`).toBe(true)
        expect(existsSync(path.join(outDir, 'fonts', name))).toBe(true)
      }
      expect([...emitted].every((name) => name.endsWith('.woff2'))).toBe(true)
    },
  )
})
