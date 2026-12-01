/**
 * `sanity`, `sanity/router`, `sanity/structure`, `sanity/presentation` and `sanity/i18n` are on
 * the path of every studio's first load, so they export nothing whose TSDoc carries `@internal` or
 * `@hidden`, types included, unless `private-exports/allowList.ts` lists the name with a comment
 * saying why it has to stay. Checked against the built `.d.ts` files, so a tagged declaration that
 * reaches an entry through `export {x} from`, `export *` or `export type *` is found wherever it is
 * declared. Type-only `never` tombstones are not exports of the declaration they replace, and are
 * skipped.
 */
import fs from 'node:fs'
import path from 'node:path'
import {fileURLToPath} from 'node:url'

import {Project} from 'ts-morph'
import {beforeAll, describe, expect, test} from 'vitest'

import {PRIVATE_EXPORTS_ALLOW_LIST} from '../private-exports/allowList'
import {
  ALLOW_LIST_PATH,
  findPrivateExports,
  findUnexplainedAllowListNames,
  formatStaleEntries,
  formatViolations,
  type PrivateTag,
  realExportNames,
} from '../private-exports/findPrivateExports'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const repoRoot = path.resolve(__dirname, '../../../..')
const sanityLibDir = path.join(repoRoot, 'packages/sanity/lib')

const ENTRIES = {
  'sanity': 'index.d.ts',
  'sanity/router': 'router.d.ts',
  'sanity/structure': 'structure.d.ts',
  'sanity/presentation': 'presentation.d.ts',
  'sanity/i18n': 'i18n.d.ts',
}

/** Binding the built `.d.ts` files and the chunks they import takes seconds on a CI runner. */
const DTS_PARSE_TIMEOUT = 60_000

describe('the root entries export nothing tagged @internal or @hidden outside the allow list', () => {
  const privateByEntry = new Map<string, Map<string, PrivateTag[]>>()
  const exportedByEntry = new Map<string, Set<string>>()

  beforeAll(() => {
    const project = new Project({skipAddingFilesFromTsConfig: true})
    for (const [entry, dtsFile] of Object.entries(ENTRIES)) {
      const sourceFile = project.addSourceFileAtPath(path.join(sanityLibDir, dtsFile))
      exportedByEntry.set(entry, realExportNames(sourceFile))
      privateByEntry.set(entry, findPrivateExports(sourceFile))
    }
  }, DTS_PARSE_TIMEOUT)

  test('the allow list has a list for each of these entries and no other', () => {
    expect(Object.keys(PRIVATE_EXPORTS_ALLOW_LIST).toSorted()).toEqual(
      Object.keys(ENTRIES).toSorted(),
    )
  })

  test('every allow-listed name has a comment explaining why', () => {
    const file = path.join(repoRoot, ALLOW_LIST_PATH)
    expect(
      findUnexplainedAllowListNames(file, fs.readFileSync(file, 'utf8')),
      'Put a comment above these names (or above the group they belong to) explaining why the ' +
        'entry has to export them.',
    ).toEqual([])
  })

  test('no name is allow-listed twice', () => {
    const duplicates = Object.entries(PRIVATE_EXPORTS_ALLOW_LIST).flatMap(([entry, names]) =>
      names
        .filter((name, index) => names.indexOf(name) !== index)
        .map((name) => `${entry}: ${name}`),
    )
    expect(duplicates).toEqual([])
  })

  for (const entry of Object.keys(ENTRIES)) {
    const allowed = PRIVATE_EXPORTS_ALLOW_LIST[entry] ?? []

    test(`${entry} exports no @internal or @hidden symbol that is not allow-listed`, () => {
      expect(formatViolations(entry, privateByEntry.get(entry)!, allowed)).toEqual([])
    })

    test(`${entry}'s allow list has no stale names`, () => {
      expect(
        formatStaleEntries(entry, privateByEntry.get(entry)!, allowed, exportedByEntry.get(entry)!),
      ).toEqual([])
    })
  }
})

describe('findPrivateExports', () => {
  const project = new Project({useInMemoryFileSystem: true})
  project.createSourceFile(
    '/lib/chunk.d.ts',
    [
      '/** @internal */',
      'export declare function internalFunction(): void',
      '/** @hidden @beta */',
      'export interface HiddenInterface {}',
      '/** @public */',
      'export declare const publicValue: number',
      '/**',
      ' * @internal',
      ' * @hidden',
      ' */',
      'export declare const bothTags: string',
      '/** @public */',
      'export declare function overloaded(a: string): void',
      '/** @hidden @public */',
      'export declare function overloaded(a: number): void',
    ].join('\n'),
  )
  project.createSourceFile(
    '/lib/star.d.ts',
    ['/** @internal */', 'export declare const throughStar: string'].join('\n'),
  )
  project.createSourceFile(
    '/lib/types.d.ts',
    [
      '/** @internal */',
      'export type ThroughTypeStar = string',
      '/** @public */',
      'export type PublicType = string',
    ].join('\n'),
  )
  project.createSourceFile(
    '/lib/barrel.d.ts',
    ['export {internalFunction as renamed} from "./chunk"', 'export * from "./star"'].join('\n'),
  )
  const entry = project.createSourceFile(
    '/lib/index.d.ts',
    [
      'export {internalFunction, HiddenInterface, publicValue, bothTags, overloaded} from "./chunk"',
      'export * from "./barrel"',
      'export type * from "./types"',
      '/**',
      ' * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver`.',
      ' * @internal',
      ' */',
      'export declare const tombstonedValue: never',
      '/**',
      ' * @deprecated Moved to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver`.',
      ' * @hidden',
      ' */',
      'export type TombstonedType = never',
      '/** @hidden @beta */',
      'export declare function localHidden(): void',
    ].join('\n'),
  )

  test('finds tagged declarations through named, renamed, star and type-star re-exports', () => {
    expect(Object.fromEntries(findPrivateExports(entry))).toEqual({
      internalFunction: ['internal'],
      HiddenInterface: ['hidden'],
      bothTags: ['internal', 'hidden'],
      overloaded: ['hidden'],
      renamed: ['internal'],
      throughStar: ['internal'],
      ThroughTypeStar: ['internal'],
      localHidden: ['hidden'],
    })
  })

  test('fails on a violation, naming the symbol, the entry, its tags and the fix', () => {
    const violations = formatViolations('sanity', findPrivateExports(entry), [])
    expect(violations).toHaveLength(8)
    expect(violations).toContain(
      '`sanity` exports `bothTags`, which is tagged @internal and @hidden. Remove the export, or ' +
        `add \`bothTags\` to the 'sanity' list in ${ALLOW_LIST_PATH} with a comment explaining ` +
        'why it has to stay on this entry.',
    )
  })

  test('passes when every violation is allow-listed', () => {
    const allowed = [
      'internalFunction',
      'HiddenInterface',
      'bothTags',
      'overloaded',
      'renamed',
      'throughStar',
      'ThroughTypeStar',
      'localHidden',
    ]
    expect(formatViolations('sanity', findPrivateExports(entry), allowed)).toEqual([])
    expect(formatViolations('sanity', findPrivateExports(entry), allowed.slice(1))).toEqual([
      expect.stringContaining('`sanity` exports `internalFunction`, which is tagged @internal.'),
    ])
  })

  test('reports allow-listed names that are no longer exported or no longer tagged', () => {
    expect(
      formatStaleEntries(
        'sanity',
        findPrivateExports(entry),
        ['internalFunction', 'publicValue', 'removedLongAgo', 'tombstonedValue'],
        realExportNames(entry),
      ),
    ).toEqual([
      `\`publicValue\` is no longer tagged @internal or @hidden on \`sanity\`: remove it from the 'sanity' list in ${ALLOW_LIST_PATH}.`,
      `\`sanity\` no longer exports \`removedLongAgo\`: remove it from the 'sanity' list in ${ALLOW_LIST_PATH}.`,
      `\`sanity\` no longer exports \`tombstonedValue\`: remove it from the 'sanity' list in ${ALLOW_LIST_PATH}.`,
    ])
  })
})

describe('findUnexplainedAllowListNames', () => {
  test('accepts a comment above a name or above its group, and nothing else', () => {
    const text = [
      'export const LIST = {',
      "  'sanity': [",
      '    // Needed by a plugin.',
      "    'commented',",
      '    // A group.',
      "    'groupStart',",
      "    'inGroup',",
      '',
      "    'afterBlankLine',",
      "    'stillUnexplained', // a trailing comment explains nothing",
      "    'alsoUnexplained',",
      '',
      '    /* Another group. */',
      "    'blockCommented',",
      '  ],',
      "  'sanity/router': [],",
      "  'sanity/i18n': ['inline'],",
      '}',
    ].join('\n')
    expect(findUnexplainedAllowListNames('allowList.ts', text)).toEqual([
      'sanity: afterBlankLine',
      'sanity: stillUnexplained',
      'sanity: alsoUnexplained',
      'sanity/i18n: inline',
    ])
  })
})
