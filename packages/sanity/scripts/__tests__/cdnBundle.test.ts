// @vitest-environment node
import {execFileSync} from 'node:child_process'
import {existsSync, mkdtempSync, readdirSync, readFileSync, rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import path from 'node:path'

import {afterAll, beforeAll, describe, expect, test} from 'vitest'

const PACKAGE_DIR = path.resolve(import.meta.dirname, '../..')
const FAMILIES = ['Inter Variable', 'IBM Plex Mono']

const outDir = mkdtempSync(path.join(tmpdir(), 'sanity-cdn-bundle-'))

/**
 * The files `index.mjs` loads before anything else runs: the files it imports statically, and
 * theirs in turn. This is what a studio on the CDN downloads before the login screen renders.
 */
function staticImportClosure(entry: string): string[] {
  const seen = new Set<string>()
  const queue = [entry]
  while (queue.length > 0) {
    const file = queue.shift() as string
    if (seen.has(file)) continue
    seen.add(file)
    // The bundle is minified: `from"./x.mjs"` and `import"./x.mjs"`, never `import("./x.mjs")`
    for (const [, specifier] of readFileSync(file, 'utf8').matchAll(
      /\b(?:from|import)\s*["'](\.[^"']+\.mjs)["']/g,
    )) {
      const imported = path.resolve(path.dirname(file), specifier)
      if (existsSync(imported)) queue.push(imported)
    }
  }
  return [...seen]
}

function sourcesOf(file: string): string[] {
  const map = `${file}.map`
  return existsSync(map) ? (JSON.parse(readFileSync(map, 'utf8')).sources as string[]) : []
}

describe('the CDN bundle', () => {
  beforeAll(() => {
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
  }, 180_000)
  afterAll(() => rmSync(outDir, {recursive: true, force: true}))

  test('ships the faces of both families in its stylesheet, with the woff2 files they reference', () => {
    const css = readFileSync(path.join(outDir, 'index.css'), 'utf8')
    for (const family of FAMILIES) expect(css).toContain(`font-family: '${family}'`)

    const referenced = new Set(
      [...css.matchAll(/url\(\.\/fonts\/([^)]+)\)/g)].map(([, name]) => name),
    )
    expect(referenced.size).toBeGreaterThan(0)
    const emitted = new Set(readdirSync(path.join(outDir, 'fonts')))
    for (const name of referenced) {
      expect(emitted.has(name), `${name} is referenced by index.css but not emitted`).toBe(true)
    }
    expect([...emitted].every((name) => name.endsWith('.woff2'))).toBe(true)
  })

  test('loads no Base UI module before the login screen', () => {
    // The login screen is what `index.mjs` and everything it imports statically render, and
    // nothing in that graph is tree-shaken further by the browser. The kit's popups (dialog,
    // tooltip, popover, menu, tabs, toast, autocomplete) are built on Base UI, which is about a
    // hundred modules: code that the entry imports statically reaches them through a lazy facade
    // (`LazyTooltip`, `LazyDialog` in `ui-components`, or a `lazy()` boundary)
    const files = staticImportClosure(path.join(outDir, 'index.mjs'))
    expect(files.length).toBeGreaterThan(1)

    const baseUi = files.flatMap((file) =>
      sourcesOf(file)
        .filter((source) => source.includes('/@base-ui/'))
        .map((source) => `${path.basename(file)}: ${source.replace(/^.*\/@base-ui\//, '')}`),
    )
    expect(baseUi.slice(0, 5), `${baseUi.length} Base UI modules in the static closure`).toEqual([])
  })
})
