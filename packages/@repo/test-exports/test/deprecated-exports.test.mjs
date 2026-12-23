// `sanity build` in the CLI reads `sanity/_deprecated-exports.json` to report which deprecated
// exports a studio imports. `@repo/test-dts-exports` checks its contents against the built entries;
// this checks that the published package resolves it and that it has the shape the CLI expects:
// sorted, unique export names by public entry.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {createRequire} from 'node:module'
import {test} from 'node:test'

const require = createRequire(import.meta.url)

void test('sanity/_deprecated-exports.json lists deprecated export names by public entry', () => {
  const list = JSON.parse(readFileSync(require.resolve('sanity/_deprecated-exports.json'), 'utf8'))
  assert.equal(typeof list, 'object')
  assert.ok(list !== null && !Array.isArray(list))
  for (const [entry, names] of Object.entries(list)) {
    assert.match(entry, /^sanity(\/[a-z][\w-]*)*$/, `${entry} is not a public entry of sanity`)
    assert.ok(Array.isArray(names) && names.length > 0, `${entry} lists no names`)
    for (const name of names) assert.equal(typeof name, 'string', `${entry} lists ${name}`)
    assert.deepEqual(
      names,
      [...new Set(names)].toSorted((a, b) => (a < b ? -1 : 1)),
      `${entry} names are not sorted and unique`,
    )
  }
})
