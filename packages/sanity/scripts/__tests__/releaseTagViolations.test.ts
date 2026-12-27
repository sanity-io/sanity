// @vitest-environment node
import path from 'node:path'

import {describe, expect, test} from 'vitest'

import {findReleaseTagViolations} from '../releaseTagViolations.mjs'

const PACKAGE_DIR = path.resolve(import.meta.dirname, '../..')
// The `lib` files are package build output (tsdown), kept as emitted
const FIXTURE_DIR = path.join(import.meta.dirname, '__fixtures__/releaseTags')

async function violationsOf(...entries: string[]) {
  const violations = await findReleaseTagViolations({
    cwd: PACKAGE_DIR,
    entryDtsFiles: entries.map((entry) => path.join(FIXTURE_DIR, 'lib', entry)),
    tsconfig: path.join(FIXTURE_DIR, 'tsconfig.json'),
  })
  return [...violations.keys()]
}

describe('findReleaseTagViolations', () => {
  test('reports a reference to a narrower tagged declaration that the entry exports', async () => {
    expect(await violationsOf('exported.d.ts')).toEqual(['Bar -> Foo'])
  })

  test('ignores a reference to a narrower tagged declaration that the entry does not export', async () => {
    expect(await violationsOf('notExported.d.ts')).toEqual([])
  })

  test('reports a declaration from a shared chunk when the entry re-exports it', async () => {
    expect(await violationsOf('reExportedFromChunk.d.ts')).toEqual(['Bar -> Foo'])
  })

  test('ignores a declaration from a shared chunk that no entry exports', async () => {
    expect(await violationsOf('notExportedFromChunk.d.ts')).toEqual([])
  })

  test('reports a declaration from a shared chunk that only another entry exports', async () => {
    expect(await violationsOf('notExportedFromChunk.d.ts', 'internals.d.ts')).toEqual([
      'Bar -> Foo',
    ])
  })
})
