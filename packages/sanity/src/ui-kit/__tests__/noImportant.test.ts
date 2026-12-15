import {readdirSync, readFileSync} from 'node:fs'
import {join, relative} from 'node:path'

import {describe, expect, test} from 'vitest'

/**
 * A `css()` value with `!important` (or Panda's `!` suffix) never applies in the built stylesheet:
 * with `hash: true` the static rewrite of `@pandacss/transformer` hashes the class name together
 * with the `!` and writes it without one, where the stylesheet has `.sanity-<hash>\!`. The rule
 * is in `bundle.css` and no element has its class. See "No `!important`" in `README.md`.
 */
const SRC = join(import.meta.dirname, '..', '..')

function cssModules(directory: string): string[] {
  return readdirSync(directory, {withFileTypes: true}).flatMap((entry) => {
    if (entry.name === 'node_modules') return []
    const path = join(directory, entry.name)
    if (entry.isDirectory()) return cssModules(path)
    return /\.css\.tsx?$/.test(entry.name) ? [path] : []
  })
}

describe('every Panda source under packages/sanity/src', () => {
  test.each(cssModules(SRC).map((file) => relative(SRC, file)))(
    '%s has no `!important` in a css() value',
    (file) => {
      const code = readFileSync(join(SRC, file), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '')
      const offending = code
        .split('\n')
        .map((line) => line.replace(/(^|\s)\/\/.*$/, ''))
        .filter((line) => /!\s*important|[\w)%]\s*!['"`]/.test(line))
      expect(offending).toEqual([])
    },
  )
})
