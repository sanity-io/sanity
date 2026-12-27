/**
 * The build deprecates the names of `packages/sanity/src/_exports/v7Deprecations.json` in the
 * built entry `.d.ts` (`deprecatedExports` in `@repo/tsdown.config`). Whether the file lists every
 * name v7 removes or moves is the release check's `missing-deprecation` rule, against the other
 * major's branch; these tests check that the build applied the file, all of it and nothing else.
 */
import fs from 'node:fs'
import path from 'node:path'

import {ts} from 'ts-morph'
import {describe, expect, test} from 'vitest'

import {readBuiltPackage, REPO_ROOT} from '../export-rules/check'

const texts = JSON.parse(
  fs.readFileSync(path.join(REPO_ROOT, 'packages/sanity/src/_exports/v7Deprecations.json'), 'utf8'),
) as Record<string, Record<string, string>>

describe('v7Deprecations.json', {timeout: 120_000}, () => {
  const built = readBuiltPackage()

  test('every name it lists is deprecated in the built entry, with its text', () => {
    const wrong: string[] = []
    for (const [entry, names] of Object.entries(texts)) {
      const exports = new Map(built.entries.get(entry)?.exports.map((info) => [info.name, info]))
      for (const [name, text] of Object.entries(names)) {
        const deprecated = exports.get(name)?.deprecated
        if (deprecated !== text) wrong.push(`${entry} ${name}: ${deprecated ?? 'not deprecated'}`)
      }
    }
    expect(wrong).toEqual([])
  })

  test('no built entry deprecates an export specifier it does not list', () => {
    const unlisted: string[] = []
    for (const [entry, {file}] of built.entries) {
      for (const declaration of file.getExportDeclarations()) {
        for (const specifier of declaration.getNamedExports()) {
          const name = specifier.getAliasNode()?.getText() ?? specifier.getName()
          const deprecated = ts
            .getJSDocTags(specifier.compilerNode)
            .some((tag) => tag.tagName.text === 'deprecated')
          if (deprecated && !texts[entry]?.[name]) unlisted.push(`${entry} ${name}`)
        }
      }
    }
    expect(unlisted).toEqual([])
  })
})
