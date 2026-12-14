import {readdirSync, readFileSync} from 'node:fs'
import {join} from 'node:path'

import {describe, expect, test} from 'vitest'

/**
 * A `css()` value with `!important` (or Panda's `!` suffix) never applies in the built stylesheet:
 * with `hash: true` the static rewrite of `@pandacss/transformer` hashes the class name together
 * with the `!` and writes it without one, where the stylesheet has `.sanity-<hash>\!`. The rule
 * is in `bundle.css` and no element has its class. See "No `!important`" in `README.md`.
 */
const SRC = join(import.meta.dirname, '..', '..')
const ROOTS = ['ui-kit', 'ui-components'].map((root) => join(SRC, root))

function cssModules(directory: string): string[] {
  return readdirSync(directory, {withFileTypes: true}).flatMap((entry) => {
    const path = join(directory, entry.name)
    if (entry.isDirectory()) return cssModules(path)
    return /\.css\.tsx?$/.test(entry.name) ? [path] : []
  })
}

describe('the kit and the studio wrappers', () => {
  test.each(ROOTS.flatMap(cssModules))('%s has no `!important` in a css() value', (file) => {
    const offending = readFileSync(file, 'utf8')
      .split('\n')
      .filter((line) => !/^\s*(\/\/|\*|\/\*)/.test(line))
      .filter((line) => /!\s*important|[\w)%]\s*!['"`]/.test(line))
    expect(offending).toEqual([])
  })
})
