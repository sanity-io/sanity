import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'

import {afterAll, beforeAll, describe, expect, test} from 'vitest'

import {staticImportSpecifiers, walkStaticClosure} from '../closure'

let dir: string

function write(file: string, code: string) {
  fs.mkdirSync(path.dirname(path.join(dir, file)), {recursive: true})
  fs.writeFileSync(path.join(dir, file), code)
}

beforeAll(() => {
  dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ui-eval-closure-'))
  write(
    'index.mjs',
    [
      `import {a} from './a.mjs'`,
      `import './side-effect.mjs'`,
      `import {jsx} from 'react/jsx-runtime'`,
      `export {b} from './chunks/b.mjs'`,
      `export * from './c.mjs'`,
      `const lazy = () => import('./lazy.mjs')`,
      `export const x = a + jsx`,
    ].join('\n'),
  )
  write('a.mjs', `import {shared} from './chunks/shared.mjs'\nexport const a = shared`)
  write('side-effect.mjs', `globalThis.sideEffect = true`)
  write('chunks/b.mjs', `import {shared} from './shared.mjs'\nexport const b = shared`)
  write('chunks/shared.mjs', `import 'rxjs'\nexport const shared = 1`)
  write('c.mjs', `export const c = 1`)
  write('lazy.mjs', `import './never-loaded-up-front.mjs'\nexport default 1`)
  write('never-loaded-up-front.mjs', `export {}`)
  write('chunks/b.mjs.map', JSON.stringify({version: 3, sources: ['x.ts', 'y.ts'], mappings: ''}))
})

afterAll(() => {
  fs.rmSync(dir, {recursive: true, force: true})
})

describe('staticImportSpecifiers', () => {
  test('lists imports and re-exports, never dynamic imports', () => {
    expect(
      staticImportSpecifiers(
        'index.mjs',
        fs.readFileSync(path.join(dir, 'index.mjs'), 'utf8'),
      ).toSorted(),
    ).toEqual(
      ['./a.mjs', './c.mjs', './chunks/b.mjs', './side-effect.mjs', 'react/jsx-runtime'].toSorted(),
    )
  })
})

describe('walkStaticClosure', () => {
  test('follows static imports once each and stops at dynamic imports', () => {
    const result = walkStaticClosure(path.join(dir, 'index.mjs'))
    expect(result.files.map((file) => file.file).toSorted()).toEqual(
      [
        'a.mjs',
        'c.mjs',
        'chunks/b.mjs',
        'chunks/shared.mjs',
        'index.mjs',
        'side-effect.mjs',
      ].toSorted(),
    )
    expect(result.externals).toEqual(['react/jsx-runtime', 'rxjs'])
    expect(result.totals.files).toBe(6)
  })

  test('sums raw and compressed bytes and reads source module counts from sourcemaps', () => {
    const result = walkStaticClosure(path.join(dir, 'index.mjs'))
    const raw = result.files.reduce((sum, file) => sum + file.raw, 0)
    expect(result.totals.raw).toBe(raw)
    expect(result.totals.gzip).toBeGreaterThan(0)
    expect(result.totals.brotli).toBeGreaterThan(0)
    expect(result.files.find((file) => file.file === 'chunks/b.mjs')?.sourceModules).toBe(2)
    expect(result.totals.sourceModules).toBe(2)
  })
})
