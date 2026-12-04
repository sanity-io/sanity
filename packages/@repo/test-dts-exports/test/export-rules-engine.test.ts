import path from 'node:path'

import {Project, type SourceFile} from 'ts-morph'
import {describe, expect, test} from 'vitest'

import {compareWithBaseline, toBaseline, unknownBaselineRules} from '../export-rules/baseline'
import {
  checkContractFrozen,
  compareContracts,
  contractProblem,
  findContractViolations,
  toContract,
} from '../export-rules/contract'
import {
  checkAllowList,
  checkEntryDeclarations,
  classOf,
  collectExports,
  type EntryDeclarations,
  type ExportRulesAllowList,
  findInternalsMissingOnV7,
  findMovedTypes,
  findNamesOutsideFolder,
  findDuplicates,
  findTagDemotions,
  findTypesMovedToInternals,
  findRuntimeDuplicates,
  findSharedPathsMissingOnV6,
  findViolations,
  formatViolation,
  gitReader,
  hasAtRuntime,
  INTERNALS_ENTRY,
  isTypeOnlyExport,
  namesOf,
  OPAQUE_STAR,
  readPackageEntries,
  type Kind,
  readRuntimeExportNames,
  readSourceKinds,
  readSourceOrigins,
  readSourceReleaseLevels,
  readSourceSurface,
  type ReleaseLevels,
  releaseLevel,
  type ReleaseTag,
  staleAllowListNames,
  typeOnlyAllowListNames,
  unallowedViolations,
} from '../export-rules/engine'

/** Binding `.d.ts` files takes seconds on a CI runner. */
const DTS_PARSE_TIMEOUT = 60_000

const EMPTY: ExportRulesAllowList = {
  internalOnPublicEntries: {},
  publicOnInternalEntries: {},
  runtimeDuplicates: {},
  duplicates: {},
}

function entryFile(entrySource: string) {
  const project = new Project({useInMemoryFileSystem: true})
  project.createSourceFile(
    '/lib/chunk.d.ts',
    [
      '/** @internal */',
      'export declare function internalFunction(): void',
      '/** @hidden @beta */',
      'export interface HiddenBeta {}',
      '/** @public */',
      'export declare const publicValue: number',
      '/**',
      ' * @internal',
      ' * @deprecated Use `publicValue`.',
      ' */',
      'export declare const deprecatedInternal: number',
      'export interface Untagged {}',
      '/** @public */',
      'export declare function overloaded(a: string): void',
      '/** @internal */',
      'export declare function overloaded(a: number): void',
      '/** @internal */',
      'export declare function partlyTagged(a: string): void',
      'export declare function partlyTagged(a: number): void',
    ].join('\n'),
  )
  project.createSourceFile(
    '/lib/star.d.ts',
    ['/** @internal */', 'export declare const throughStar: string'].join('\n'),
  )
  project.createSourceFile(
    '/lib/types.d.ts',
    ['/** @beta */', 'export type ThroughTypeStar = string'].join('\n'),
  )
  return project.createSourceFile('/lib/index.d.ts', entrySource)
}

const ENTRY = entryFile(
  [
    'export {internalFunction, HiddenBeta, publicValue, deprecatedInternal, Untagged, overloaded, partlyTagged} from "./chunk"',
    'export {internalFunction as renamed} from "./chunk"',
    'export * from "./star"',
    'export type * from "./types"',
    '/** @alpha */',
    'export declare function localAlpha(): void',
  ].join('\n'),
)

describe('entries', () => {
  test('are classified by the export rules', () => {
    expect(classOf('sanity')).toBe('public')
    expect(classOf('sanity/structure')).toBe('public')
    expect(classOf(INTERNALS_ENTRY)).toBe('internal')
    expect(classOf(`${INTERNALS_ENTRY}/structure`)).toBe('internal')
    expect(classOf('sanity/_internal')).toBe('internal')
    expect(classOf('sanity/_singletons')).toBe('internal')
    expect(classOf('sanity/_unstable-embedded')).toBe('internal')
    expect(classOf('sanity/cli')).toBe('internal')
  })

  test('are read from publishConfig.exports, with the .d.ts next to each .js, leaving out the stylesheet and the manifest', () => {
    expect(
      readPackageEntries({
        exports: {'.': './src/index.ts'},
        publishConfig: {
          exports: {
            '.': {source: './src/index.ts', default: './lib/index.js'},
            './router': './lib/router.js',
            './bundle.css': {types: './lib/bundle-css.d.ts', default: './lib/bundle.css'},
            './package.json': './package.json',
          },
        },
      }),
    ).toEqual([
      {entry: 'sanity', dts: './lib/index.d.ts'},
      {entry: 'sanity/router', dts: './lib/router.d.ts'},
    ])
  })

  test('fail when one is undeclared, declared with the wrong class, or no longer exists', () => {
    const declarations: EntryDeclarations = {
      'sanity': 'public',
      'sanity/cli': 'public',
      'sanity/desk': 'public',
    }
    expect(checkEntryDeclarations(['sanity', 'sanity/cli', 'sanity/router'], declarations)).toEqual(
      [
        expect.stringContaining('`sanity/cli` is declared `public`'),
        expect.stringContaining(
          '`sanity/router` is in packages/sanity/package.json#exports but not in',
        ),
        expect.stringContaining(
          'declares `sanity/desk`, which packages/sanity/package.json#exports no longer has',
        ),
      ],
    )
    expect(
      checkEntryDeclarations(['sanity', 'sanity/cli'], {
        'sanity': 'public',
        'sanity/cli': 'internal',
      }),
    ).toEqual([])
  })
})

describe('tags', () => {
  test('are read through named, renamed, star and type-star re-exports, and from every overload', () => {
    const tags = Object.fromEntries(
      collectExports(ENTRY).map(({name, tags}) => [name, [...tags].sort()]),
    )
    expect(tags).toEqual({
      internalFunction: ['internal'],
      HiddenBeta: ['beta', 'hidden'],
      publicValue: ['public'],
      deprecatedInternal: ['deprecated', 'internal'],
      Untagged: [],
      overloaded: ['internal', 'public'],
      partlyTagged: ['internal'],
      renamed: ['internal'],
      throughStar: ['internal'],
      ThroughTypeStar: ['beta'],
      localAlpha: ['alpha'],
    })
  })

  test('include the entry’s export specifier, which deprecates a name for that entry only', () => {
    const project = new Project({useInMemoryFileSystem: true})
    project.getFileSystem().writeFileSync('/lib/package.json', '{"name": "sanity"}')
    project.createSourceFile(
      '/lib/chunk.d.ts',
      [
        '/** @internal */ interface Thing { value: string }',
        '/** @internal */ declare function useThing(): Thing',
        'export { Thing as t, useThing as n }',
      ].join('\n'),
    )
    const imports = 'import { n as useThing, t as Thing } from "./chunk.js";'
    const publicEntry = project.createSourceFile(
      '/lib/index.d.ts',
      [
        imports,
        'export { /** @deprecated Import it from `sanity/i18n`. */ type Thing, useThing };',
      ].join('\n'),
    )
    const internals = project.createSourceFile(
      '/lib/internals.d.ts',
      [imports, 'export { type Thing, useThing };'].join('\n'),
    )
    const read = (file: SourceFile) =>
      Object.fromEntries(
        collectExports(file).map(({name, tags, deprecated}) => [
          name,
          {tags: [...tags].sort(), deprecated},
        ]),
      )
    expect(read(publicEntry)).toEqual({
      Thing: {tags: ['deprecated', 'internal'], deprecated: 'Import it from `sanity/i18n`.'},
      useThing: {tags: ['internal'], deprecated: null},
    })
    expect(read(internals)).toEqual({
      Thing: {tags: ['internal'], deprecated: null},
      useThing: {tags: ['internal'], deprecated: null},
    })
    expect(
      findViolations('sanity', 'public', collectExports(publicEntry)).map(
        ({rule, name}) => `${rule} ${name}`,
      ),
    ).toEqual(['internal-on-public useThing'])
  })
})

describe('on a public entry', () => {
  const violations = findViolations('sanity', 'public', collectExports(ENTRY))

  test('@internal fails unless it is also @deprecated, @hidden is not @internal, and untagged exports fail and count as @internal', () => {
    expect(violations.map(({rule, name}) => `${rule} ${name}`).sort()).toEqual([
      'internal-on-public Untagged',
      'internal-on-public internalFunction',
      'internal-on-public overloaded',
      'internal-on-public partlyTagged',
      'internal-on-public renamed',
      'internal-on-public throughStar',
      'untagged Untagged',
      'untagged partlyTagged',
    ])
  })

  test(
    'an overload without a tag is untagged even when another overload has one',
    {timeout: DTS_PARSE_TIMEOUT},
    () => {
      const partlyTagged = collectExports(ENTRY).find(({name}) => name === 'partlyTagged')!
      expect(partlyTagged.declarationTags.map((tags) => [...tags])).toEqual([['internal'], []])
      expect(
        findViolations(`${INTERNALS_ENTRY}/2`, 'internal', [partlyTagged]).map(({rule}) => rule),
        'on the internals entry it only lacks a tag, since a declaration without one counts as @internal',
      ).toEqual(['untagged'])
    },
  )

  test('an allow-listed @internal name passes, and turns stale once it stops breaking the rule', () => {
    const allowList: ExportRulesAllowList = {
      ...EMPTY,
      internalOnPublicEntries: {
        sanity: {
          internalFunction: {reason: 'Imported by a published plugin.', ticket: 'SAPP-1'},
          publicValue: {reason: 'Was internal.', ticket: 'SAPP-2'},
        },
      },
      publicOnInternalEntries: {},
    }
    expect(unallowedViolations(violations, allowList).map(({name}) => name)).not.toContain(
      'internalFunction',
    )
    expect(staleAllowListNames('sanity', violations, allowList)).toEqual([
      expect.stringContaining(
        '`sanity`: `publicValue` is in `internalOnPublicEntries` but no longer breaks the rule',
      ),
    ])
  })

  test('a failure names the entry, the export, its tags and the fix', () => {
    expect(formatViolation(violations.find(({name}) => name === 'overloaded')!)).toBe(
      '`sanity` exports `overloaded`, tagged @internal @public. A public entry exports nothing @internal unless it is ' +
        '@deprecated: move it to an internal entry, or allow-list it in ' +
        'packages/@repo/test-dts-exports/export-rules/allowList.ts with a reason and the ticket that decides its release tag.',
    )
  })
})

describe('type-only exports', () => {
  const exports = collectExports(ENTRY)
  const types = new Set(['HiddenBeta', 'Untagged', 'ThroughTypeStar'])
  const isTypeOnly = ({name}: {name: string}) => types.has(name)
  const rules = (violations: readonly {rule: string; name: string}[]) =>
    violations.map(({rule, name}) => `${rule} ${name}`).sort()

  test('are read from the built JavaScript, and from the declarations only behind an opaque star export', () => {
    const untagged = exports.find(({name}) => name === 'Untagged')!
    const internalFunction = exports.find(({name}) => name === 'internalFunction')!
    expect(isTypeOnlyExport(new Set(['internalFunction']), internalFunction)).toBe(false)
    expect(isTypeOnlyExport(new Set(), internalFunction)).toBe(true)
    expect(isTypeOnlyExport(new Set([OPAQUE_STAR]), internalFunction)).toBe(false)
    expect(isTypeOnlyExport(new Set([OPAQUE_STAR]), untagged)).toBe(true)
  })

  test('break no tag rule on v6, so they need no exception there', () => {
    expect(rules(findViolations('sanity', 'public', exports, {major: 'v6', isTypeOnly}))).toEqual(
      rules(findViolations('sanity', 'public', exports)).filter(
        (violation) => !violation.endsWith(' Untagged'),
      ),
    )
    expect(
      rules(findViolations('sanity/_internal', 'internal', exports, {major: 'v6', isTypeOnly})),
    ).not.toContain('public-on-internal HiddenBeta')
  })

  test('break the tag rules on v7, where the allow list exempts none of them', () => {
    const publicViolations = findViolations('sanity', 'public', exports, {major: 'v7', isTypeOnly})
    const internalViolations = findViolations('sanity/_internal', 'internal', exports, {
      major: 'v7',
      isTypeOnly,
    })
    const allowList: ExportRulesAllowList = {
      ...EMPTY,
      internalOnPublicEntries: {
        sanity: {
          Untagged: {reason: 'Imported by a published plugin.', ticket: 'SAPP-1'},
          internalFunction: {reason: 'Imported by a published plugin.', ticket: 'SAPP-1'},
        },
      },
      publicOnInternalEntries: {'sanity/_internal': {HiddenBeta: {reason: 'Shared.'}}},
    }
    const violations = [...publicViolations, ...internalViolations]
    expect(rules(unallowedViolations(violations, allowList))).toEqual(
      expect.arrayContaining([
        'internal-on-public Untagged',
        'untagged Untagged',
        'public-on-internal HiddenBeta',
      ]),
    )
    expect(rules(unallowedViolations(violations, allowList))).not.toContain(
      'internal-on-public internalFunction',
    )
    expect(typeOnlyAllowListNames(violations, allowList)).toEqual([
      expect.stringContaining(
        '`sanity`: `Untagged` is in `internalOnPublicEntries`, and it is a type-only export',
      ),
      expect.stringContaining(
        '`sanity/_internal`: `HiddenBeta` is in `publicOnInternalEntries`, and it is a type-only export',
      ),
    ])
    expect(
      formatViolation(
        publicViolations.find(
          ({rule, name}) => rule === 'internal-on-public' && name === 'Untagged',
        )!,
      ),
    ).toContain('tag it `@hidden @alpha` (or wider), or remove it')
  })

  test('are never duplicates on v6', () => {
    const exportsByEntry = new Map([
      [
        'sanity',
        [
          {
            name: 'Shared',
            tags: new Set(['internal']),
            declarationTags: [],
            own: true,
            tombstone: false,
            deprecated: null,
            kind: 'type' as const,
          },
        ],
      ],
      [
        'sanity/structure',
        [
          {
            name: 'Shared',
            tags: new Set(['internal']),
            declarationTags: [],
            own: true,
            tombstone: false,
            deprecated: null,
            kind: 'type' as const,
          },
        ],
      ],
    ])
    expect(findDuplicates(exportsByEntry).map(({entry}) => entry)).toEqual([
      'sanity',
      'sanity/structure',
    ])
    expect(findDuplicates(exportsByEntry, () => true)).toEqual([])
  })

  test('never move to the internals entries: one a public entry has a tombstone for fails', () => {
    const violations = findTypesMovedToInternals(
      new Map([
        [`${INTERNALS_ENTRY}/lazy`, new Set(['MovedType', 'NewType'])],
        ['sanity/_singletons', new Set(['SingletonType'])],
      ]),
      new Map([
        ['sanity', new Set(['MovedType', 'SingletonType'])],
        [`${INTERNALS_ENTRY}`, new Set(['NewType'])],
      ]),
    )
    expect(violations).toEqual([
      {
        rule: 'type-moved-to-internals',
        entry: `${INTERNALS_ENTRY}/lazy`,
        name: 'MovedType',
        tags: [],
        other: 'sanity',
        typeOnly: true,
      },
    ])
    expect(unallowedViolations(violations, EMPTY)).toEqual(violations)
    expect(formatViolation(violations[0]!)).toContain(
      'A type-only export never moves to the internals entries',
    )
  })
})

describe('on an internal entry', () => {
  const exports = collectExports(ENTRY)

  test('@public, @beta and @alpha fail, and @internal passes', () => {
    expect(
      findViolations('sanity/_internal', 'internal', exports)
        .filter(({rule}) => rule === 'public-on-internal')
        .map(({name}) => name)
        .sort(),
    ).toEqual(['HiddenBeta', 'ThroughTypeStar', 'localAlpha', 'overloaded', 'publicValue'])
  })

  test('the allow list covers other internal entries, but never the internals entry or its subpaths', () => {
    const allowList: ExportRulesAllowList = {
      ...EMPTY,
      internalOnPublicEntries: {},
      publicOnInternalEntries: {
        'sanity/_internal': {publicValue: {reason: 'Context shared with plugins.'}},
        [`${INTERNALS_ENTRY}/structure`]: {publicValue: {reason: 'Not allowed here.'}},
      },
    }
    const declarations: EntryDeclarations = {
      'sanity/_internal': 'internal',
      [`${INTERNALS_ENTRY}/structure`]: 'internal',
    }
    expect(checkAllowList(allowList, declarations)).toEqual([
      expect.stringContaining('the internals entry and its subpaths allow no exceptions'),
    ])
    const names = (entry: string) =>
      unallowedViolations(findViolations(entry, 'internal', exports), allowList).map(
        ({name}) => name,
      )
    expect(names('sanity/_internal')).not.toContain('publicValue')
    expect(names(`${INTERNALS_ENTRY}/structure`)).toContain('publicValue')
  })
})

describe('on sanity/_singletons and sanity/_unstable-embedded', () => {
  const exports = collectExports(ENTRY)

  test('no tag rule applies', () => {
    expect(findViolations('sanity/_internal', 'internal', exports)).not.toEqual([])
    expect(findViolations('sanity/_singletons', 'internal', exports)).toEqual([])
    expect(findViolations('sanity/_unstable-embedded', 'internal', exports)).toEqual([])
  })

  test('the allow list takes no names for them', () => {
    const allowList: ExportRulesAllowList = {
      ...EMPTY,
      publicOnInternalEntries: {
        'sanity/_singletons': {publicValue: {reason: 'Context shared with plugins.'}},
        'sanity/_unstable-embedded': {publicValue: {reason: 'Needed for embedding.'}},
      },
    }
    const declarations: EntryDeclarations = {
      'sanity/_singletons': 'internal',
      'sanity/_unstable-embedded': 'internal',
    }
    expect(checkAllowList(allowList, declarations)).toEqual([
      expect.stringContaining('lists `sanity/_singletons`, which no tag rule applies to'),
      expect.stringContaining('lists `sanity/_unstable-embedded`, which no tag rule applies to'),
    ])
  })
})

describe('re-exports from other packages', () => {
  const project = new Project({useInMemoryFileSystem: true})
  const fs = project.getFileSystem()
  fs.writeFileSync('/packages/sanity/package.json', JSON.stringify({name: 'sanity'}))
  project.createSourceFile('/packages/sanity/lib/chunk.d.ts', 'export interface Local {}')
  for (const [name, source] of [
    ['@sanity/types', '/** @internal */\nexport interface FromTypes {}'],
    ['@sanity/client', 'export type FromClient = string'],
    ['@sanity/schema', 'export declare const FROM_SCHEMA: string[]'],
    ['i18next', '/** @public */\nexport type TFunction = () => string'],
  ]) {
    fs.writeFileSync(`/node_modules/${name}/package.json`, JSON.stringify({name}))
    project.createSourceFile(`/node_modules/${name}/dist/index.d.ts`, source!)
  }
  const entry = project.createSourceFile(
    '/packages/sanity/lib/index.d.ts',
    [
      'export {Local} from "./chunk"',
      'export {FromTypes} from "../../../node_modules/@sanity/types/dist/index"',
      'export {FromClient} from "../../../node_modules/@sanity/client/dist/index"',
      'export {FROM_SCHEMA} from "../../../node_modules/@sanity/schema/dist/index"',
      'export {TFunction} from "../../../node_modules/i18next/dist/index"',
    ].join('\n'),
  )

  test('follow no tag rule: only names that `sanity` declares do', () => {
    expect(findViolations('sanity', 'public', collectExports(entry))).toEqual([
      {rule: 'untagged', entry: 'sanity', name: 'Local', tags: []},
      {rule: 'internal-on-public', entry: 'sanity', name: 'Local', tags: []},
    ])
    expect(
      findViolations('sanity/cli', 'internal', collectExports(entry)).map(({name}) => name),
    ).toEqual(['Local'])
  })

  test('are no duplicates either, since only `sanity` could deprecate them', () => {
    const exports = collectExports(entry)
    expect(
      findDuplicates(
        new Map([
          ['sanity', exports],
          ['sanity/structure', exports.filter(({name}) => name !== 'Local')],
        ]),
      ),
    ).toEqual([])
  })

  test('a name `sanity` adds to another package inside `declare module` follows no tag rule', () => {
    project.createSourceFile(
      '/packages/sanity/lib/augment.d.ts',
      [
        'import "../../../node_modules/@sanity/types/dist/index"',
        'declare module "../../../node_modules/@sanity/types/dist/index" {',
        '  export interface AugmentedComponents {}',
        '}',
      ].join('\n'),
    )
    const augmented = project.createSourceFile(
      '/packages/sanity/lib/augmented.d.ts',
      ['import "./augment"', 'export * from "../../../node_modules/@sanity/types/dist/index"'].join(
        '\n',
      ),
    )
    const exports = collectExports(augmented)
    expect(exports.map(({name, own}) => [name, own])).toEqual([
      ['FromTypes', false],
      ['AugmentedComponents', false],
    ])
    expect(findViolations('sanity', 'public', exports)).toEqual([])
  })
})

describe('tombstones', () => {
  const project = new Project({useInMemoryFileSystem: true})
  const entry = project.createSourceFile(
    '/lib/internals.d.ts',
    [
      '/** @deprecated Moved to `…/structure`. */',
      'export type MovedType = never',
      '/** @deprecated Moved to `…/structure`. */',
      'export declare const movedValue: never',
      '/** @internal */',
      'export declare const kept: string',
    ].join('\n'),
  )

  test('fail on the internals entry and its subpaths, and nowhere else', () => {
    const exports = collectExports(entry)
    expect(
      findViolations(`${INTERNALS_ENTRY}/structure`, 'internal', exports)
        .filter(({rule}) => rule === 'tombstone-on-internals')
        .map(({name}) => name),
    ).toEqual(['MovedType', 'movedValue'])
    expect(
      findViolations('sanity', 'public', exports).filter(
        ({rule}) => rule === 'tombstone-on-internals',
      ),
    ).toEqual([])
  })
})

describe('surfaces', () => {
  const files: Record<string, string> = {
    'packages/sanity/package.json': JSON.stringify({
      exports: {
        '.': {monorepo: './src/_exports/index.ts', default: './lib/index.js'},
        [`./${INTERNALS_ENTRY.slice('sanity/'.length)}`]: {
          monorepo: './src/_exports/internals.ts',
          default: './lib/internals.js',
        },
        './package.json': './package.json',
      },
    }),
    'packages/sanity/src/_exports/index.ts': [
      "export {a, b as renamed, type C} from '../core/a'",
      "export * from './reexports/more'",
      "export type * from '@sanity/types'",
      'export const local = 1',
    ].join('\n'),
    'packages/sanity/src/_exports/reexports/more.ts': "export {fromStar} from '../../core/b'",
    'packages/sanity/src/_exports/internals.ts':
      "export {useInternal, type InternalType} from '../core/c'",
  }
  const read = (repoPath: string) => files[repoPath] ?? null

  test('are read from the source barrels, following relative star exports only', () => {
    const surface = readSourceSurface(read, () => true)
    expect(
      Object.fromEntries([...surface].map(([entry, names]) => [entry, [...names].sort()])),
    ).toEqual({
      sanity: ['C', 'a', 'fromStar', 'local', 'renamed'],
      [INTERNALS_ENTRY]: ['InternalType', 'useInternal'],
    })
  })

  test('runtime names are read from the built JavaScript, through relative star exports', () => {
    const lib: Record<string, string> = {
      'lib/index.js': [
        "import {x} from './chunk.js'",
        'export { a, b as renamed, x as default };',
        "export * from './more.js'",
        'export function fn() {}',
        'export const value = 1',
      ].join('\n'),
      'lib/more.js': 'export { fromStar }',
    }
    expect([...readRuntimeExportNames((file) => lib[file] ?? null, 'lib/index.js')].sort()).toEqual(
      ['a', 'fn', 'fromStar', 'renamed', 'value'],
    )
  })

  test('a runtime star export of another package makes the entry opaque at runtime', () => {
    const lib: Record<string, string> = {
      'lib/index.js': ['export { a };', 'export * from "@sanity/types"'].join('\n'),
      'lib/internals.js': 'export { a, b };',
    }
    const runtime = readRuntimeExportNames((file) => lib[file] ?? null, 'lib/index.js')
    expect([...runtime].sort()).toEqual([OPAQUE_STAR, 'a'])
    expect([hasAtRuntime(runtime, 'a'), hasAtRuntime(runtime, 'b')]).toEqual([true, undefined])
    expect(hasAtRuntime(new Set(['a']), 'b')).toBe(false)
    expect(
      findRuntimeDuplicates(
        new Map([
          ['sanity', runtime],
          [INTERNALS_ENTRY, new Set([OPAQUE_STAR, 'b'])],
        ]),
      ).map(({entry, name}) => `${entry} ${name}`),
      'an opaque star is not a name',
    ).toEqual([])
    const v7 = new Map([['sanity', new Map<string, Kind>([['b', 'value']])]])
    const v6 = new Map([['sanity', new Map<string, Kind>([['b', 'value']])]])
    expect(
      findSharedPathsMissingOnV6(v7, v6, new Map([['sanity', runtime]])),
      'the package star may provide it at runtime',
    ).toEqual([])
    expect(
      findSharedPathsMissingOnV6(v7, v6, new Map([['sanity', new Set(['a'])]])).map(
        ({detail}) => detail,
      ),
    ).toEqual(['not-at-runtime'])
  })

  test('v7 fails for anything v6 exports from the internals entry and its subpaths that it lacks', () => {
    const v6 = new Map([
      [INTERNALS_ENTRY, new Set(['kept', 'dropped'])],
      [`${INTERNALS_ENTRY}/2`, new Set(['moved'])],
      ['sanity', new Set(['publicOnly'])],
    ])
    const v7 = new Map([
      [INTERNALS_ENTRY, new Set(['kept', 'moved', 'newOnV7'])],
      ['sanity', new Set<string>()],
    ])
    expect(findInternalsMissingOnV7(v6, v7).map(({entry, name}) => `${entry} ${name}`)).toEqual([
      `${INTERNALS_ENTRY} dropped`,
      `${INTERNALS_ENTRY}/2 moved`,
    ])
  })

  test('a runtime export of the internals entry may not be one of another entry, sanity/_unstable-embedded aside', () => {
    const runtime = new Map([
      [INTERNALS_ENTRY, new Set(['useInternal', 'other'])],
      ['sanity', new Set(['useInternal'])],
      ['sanity/_unstable-embedded', new Set(['useInternal', 'other'])],
      [`${INTERNALS_ENTRY}/2`, new Set(['other'])],
    ])
    expect(
      findRuntimeDuplicates(runtime).map(({entry, name, other}) => `${entry} ${name} (${other})`),
    ).toEqual([
      `sanity useInternal (${INTERNALS_ENTRY})`,
      `${INTERNALS_ENTRY}/2 other (${INTERNALS_ENTRY})`,
      `${INTERNALS_ENTRY} other (${INTERNALS_ENTRY}/2)`,
    ])
    const allowList: ExportRulesAllowList = {
      ...EMPTY,
      runtimeDuplicates: {
        sanity: {useInternal: {reason: 'A published plugin links it from here.'}},
      },
    }
    expect(
      unallowedViolations(findRuntimeDuplicates(runtime), allowList).map(({entry}) => entry),
    ).not.toContain('sanity')
  })

  test('a name both majors export is at the same entry on both, with the same kind, and a name new on v7 needs nothing on v6', () => {
    const kinds = (entries: Record<string, Record<string, Kind>>) =>
      new Map(
        Object.entries(entries).map(([entry, names]) => [entry, new Map(Object.entries(names))]),
      )
    const v7 = kinds({
      [`${INTERNALS_ENTRY}/hooks`]: {useMoved: 'value', useShared: 'value', useNew: 'value'},
      'sanity/i18n': {useTranslation: 'value', TFunction: 'type'},
      'sanity': {OnlyTypeOnV6: 'value', NotAtRuntime: 'value'},
    })
    const v6 = kinds({
      'sanity': {
        useMoved: 'value',
        useTranslation: 'value',
        TFunction: 'type',
        OnlyTypeOnV6: 'type',
        NotAtRuntime: 'value',
      },
      [INTERNALS_ENTRY]: {useMoved: 'value'},
      [`${INTERNALS_ENTRY}/hooks`]: {useShared: 'value'},
      'sanity/i18n': {TFunction: 'type'},
    })
    const v6Runtime = new Map([
      ['sanity', new Set(['useMoved', 'useTranslation'])],
      [`${INTERNALS_ENTRY}/hooks`, new Set(['useShared'])],
    ])
    const found = findSharedPathsMissingOnV6(v7, v6, v6Runtime)
    expect(found.map(({entry, name, detail}) => `${entry} ${name} ${detail}`)).toEqual([
      `${INTERNALS_ENTRY}/hooks useMoved missing`,
      'sanity/i18n useTranslation missing',
      'sanity OnlyTypeOnV6 type-only',
      'sanity NotAtRuntime not-at-runtime',
    ])
    expect(formatViolation(found[1]!)).toBe(
      'v7 exports `useTranslation` from `sanity/i18n`, and v6 exports it from sanity but not from `sanity/i18n`. A name both majors export is at the same path on both: export it from `sanity/i18n` on v6 as well.',
    )
  })

  test('kinds are read through re-exports and imports, and a name from another package is unknown', () => {
    const files: Record<string, string> = {
      'packages/sanity/package.json': JSON.stringify({
        exports: {'.': {monorepo: './src/_exports/index.ts'}},
      }),
      'packages/sanity/src/_exports/index.ts': [
        "export {useThing, type Thing} from '../core/thing'",
        "export {Shape} from '../core/thing'",
        "export {Reexported} from '../core/barrel'",
        "export {fromPackage} from 'some-package'",
        "import {imported} from '../core/thing'",
        'export {imported}',
      ].join('\n'),
      'packages/sanity/src/core/thing.ts': [
        'export function useThing() {}',
        'export interface Thing {}',
        'export type Shape = {a: 1}',
        'export const imported = 1',
      ].join('\n'),
      'packages/sanity/src/core/barrel.ts': "export * from './deep'",
      'packages/sanity/src/core/deep.ts': 'export class Reexported {}',
    }
    const surface = readSourceKinds(
      (repoPath) => files[repoPath] ?? null,
      () => true,
    )
    expect(Object.fromEntries(surface.get('sanity')!)).toEqual({
      useThing: 'value',
      Thing: 'type',
      Shape: 'type',
      Reexported: 'value',
      fromPackage: 'unknown',
      imported: 'value',
    })
  })

  test('a star export from a workspace package is followed, and one from any other package is opaque', () => {
    const files: Record<string, string> = {
      'packages/sanity/package.json': JSON.stringify({
        exports: {'.': {monorepo: './src/_exports/index.ts'}},
      }),
      'packages/sanity/src/_exports/index.ts': [
        "export * from '@sanity/types'",
        "export * from 'not-in-the-workspace'",
      ].join('\n'),
      'packages/@sanity/types/package.json': JSON.stringify({
        name: '@sanity/types',
        exports: {'.': {monorepo: './src/index.ts'}},
      }),
      'packages/@sanity/types/src/index.ts':
        'export interface SchemaType {}\nexport function defineType() {}',
    }
    const surface = readSourceKinds(
      (repoPath) => files[repoPath] ?? null,
      () => true,
    )
    expect(Object.fromEntries(surface.get('sanity')!)).toEqual({
      SchemaType: 'type',
      defineType: 'value',
      [OPAQUE_STAR]: 'unknown',
    })
    expect([...namesOf(surface).get('sanity')!].sort()).toEqual(['SchemaType', 'defineType'])
    const v7 = new Map([['sanity', new Map<string, Kind>([['fromThatPackage', 'value']])]])
    const v6 = new Map([
      ['sanity', new Map<string, Kind>([[OPAQUE_STAR, 'unknown']])],
      ['sanity/migrate', new Map<string, Kind>([['fromThatPackage', 'value']])],
    ])
    expect(findSharedPathsMissingOnV6(v7, v6), 'an opaque star may provide it').toEqual([])
  })

  test('a runtime star export of names an earlier type-only star export provides keeps them values', () => {
    const files: Record<string, string> = {
      'packages/sanity/package.json': JSON.stringify({
        exports: {'.': {monorepo: './src/_exports/index.ts'}},
      }),
      'packages/sanity/src/_exports/index.ts': [
        "export type {defineField} from '@sanity/types'",
        "export type * from '@sanity/types'",
        "export * from './reexports/runtime'",
      ].join('\n'),
      'packages/sanity/src/_exports/reexports/runtime.ts':
        "export {defineType, defineField} from '@sanity/types'",
      'packages/@sanity/types/package.json': JSON.stringify({
        name: '@sanity/types',
        exports: {'.': {monorepo: './src/index.ts'}},
      }),
      'packages/@sanity/types/src/index.ts': [
        'export interface SchemaType {}',
        'export function defineType() {}',
        'export function defineField() {}',
      ].join('\n'),
    }
    const surface = readSourceKinds(
      (repoPath) => files[repoPath] ?? null,
      () => true,
    )
    expect(Object.fromEntries(surface.get('sanity')!)).toEqual({
      defineField: 'type',
      SchemaType: 'type',
      defineType: 'value',
    })
  })

  test('a default export is only `default`, which a star export never carries', () => {
    const files: Record<string, string> = {
      'packages/sanity/package.json': JSON.stringify({
        exports: {'.': {monorepo: './src/_exports/index.ts'}},
      }),
      'packages/sanity/src/_exports/index.ts': [
        "export * from '../core/component'",
        "export * from '../core/builder'",
        "export {default as Renamed} from '../core/component'",
      ].join('\n'),
      'packages/sanity/src/core/component.ts': [
        'export default function Hidden() {}',
        'export function Shown() {}',
      ].join('\n'),
      'packages/sanity/src/core/builder.ts': 'export default class HiddenBuilder {}',
    }
    const surface = readSourceKinds(
      (repoPath) => files[repoPath] ?? null,
      () => true,
    )
    expect(Object.fromEntries(surface.get('sanity')!)).toEqual({
      Renamed: 'value',
      Shown: 'value',
    })
  })

  test('a star export of a package carries the names a side-effect import adds to it with `declare module`', () => {
    const files: Record<string, string> = {
      'packages/sanity/package.json': JSON.stringify({
        exports: {
          '.': {monorepo: './src/_exports/index.ts'},
          './plain': {monorepo: './src/_exports/plain.ts'},
        },
      }),
      'packages/sanity/src/_exports/index.ts': [
        "import 'some-styles.css'",
        "import '../core/definitionExtensions'",
        "export type * from '@sanity/types'",
      ].join('\n'),
      'packages/sanity/src/_exports/plain.ts': "export type * from '@sanity/types'",
      'packages/sanity/src/core/definitionExtensions.ts': [
        "import {type ComponentType} from 'react'",
        "declare module '@sanity/types' {",
        '  export interface StringComponents {',
        '    input?: ComponentType',
        '  }',
        '  export interface SchemaType {',
        '    extra?: string',
        '  }',
        '}',
      ].join('\n'),
      'packages/@sanity/types/package.json': JSON.stringify({
        name: '@sanity/types',
        exports: {'.': {monorepo: './src/index.ts'}},
      }),
      'packages/@sanity/types/src/index.ts': 'export interface SchemaType {}',
    }
    const surface = readSourceKinds(
      (repoPath) => files[repoPath] ?? null,
      () => true,
    )
    expect(Object.fromEntries(surface.get('sanity')!)).toEqual({
      SchemaType: 'type',
      StringComponents: 'type',
    })
    expect(Object.fromEntries(surface.get('sanity/plain')!), 'without the import').toEqual({
      SchemaType: 'type',
    })
  })

  test('gitReader reads files at a ref from one git archive', () => {
    const read = gitReader(path.resolve(__dirname, '../../../..'), 'HEAD')
    expect(JSON.parse(read('packages/sanity/package.json')!).name).toBe('sanity')
    expect(read('packages/sanity/no-such-file.ts')).toBeNull()
    expect(() =>
      gitReader(path.resolve(__dirname, '../../../..'), 'refs/heads/no-such-branch'),
    ).toThrow(/refs\/heads\/no-such-branch is missing/)
  })

  test('a name new on v7 never fails the shared path', () => {
    const v7 = new Map([
      [`${INTERNALS_ENTRY}/1`, new Map<string, Kind>([['STUDIO_SKIP', 'value']])],
    ])
    expect(findSharedPathsMissingOnV6(v7, new Map())).toEqual([])
  })

  test('a type moved from a public entry on v6 to the internals entry fails, and nothing exempts it', () => {
    const v7Types = new Map([[INTERNALS_ENTRY, new Set(['MovedType', 'NewType'])]])
    const v6 = new Map([
      ['sanity', new Set(['MovedType'])],
      [`${INTERNALS_ENTRY}/1`, new Set(['NewType'])],
    ])
    const violations = findMovedTypes(v7Types, v6, new Map())
    expect(violations.map(({name, other}) => `${name} (${other})`)).toEqual(['MovedType (sanity)'])
    expect(
      findMovedTypes(v7Types, v6, new Map([['sanity', new Set(['MovedType'])]])),
      'a type v7 still exports from a public entry has not moved',
    ).toEqual([])
    expect(unallowedViolations(violations, EMPTY)).toEqual(violations)
  })
})

describe('deprecations, kinds and duplicates', () => {
  const project = new Project({useInMemoryFileSystem: true})
  const file = (path: string, lines: string[]) => project.createSourceFile(path, lines.join('\n'))
  const root = file('/lib/root.d.ts', [
    '/**',
    ' * @public',
    ' * @deprecated Import it from `sanity/i18n`.',
    ' */',
    'export declare function useTranslation(): void',
    '/** @public */',
    'export interface Options {}',
    '/** @public */',
    'export declare class Builder {}',
    '/** @public */',
    'export declare const shared: number',
  ])
  const i18n = file('/lib/i18n.d.ts', [
    '/** @public */',
    'export declare function useTranslation(): void',
    '/** @public */',
    'export declare const shared: number',
  ])
  const embedded = file('/lib/embedded.d.ts', [
    '/** @public */',
    'export declare const shared: number',
  ])

  test('collectExports reads the @deprecated text and the kind', () => {
    expect(
      collectExports(root).map(({name, deprecated, kind}) => ({name, deprecated, kind})),
    ).toEqual([
      {name: 'useTranslation', deprecated: 'Import it from `sanity/i18n`.', kind: 'value'},
      {name: 'Options', deprecated: null, kind: 'type'},
      {name: 'Builder', deprecated: null, kind: 'value'},
      {name: 'shared', deprecated: null, kind: 'value'},
    ])
  })

  test('a duplicate passes when every copy but its home is @deprecated or allow-listed, and _unstable-embedded never counts', () => {
    const byEntry = new Map([
      ['sanity', collectExports(root)],
      ['sanity/i18n', collectExports(i18n)],
      ['sanity/_unstable-embedded', collectExports(embedded)],
    ])
    const violations = findDuplicates(byEntry)
    expect(violations.map(({entry, name}) => `${entry} ${name}`)).toEqual([
      'sanity shared',
      'sanity/i18n shared',
    ])
    expect(unallowedViolations(violations, EMPTY).map(({entry}) => entry)).toEqual([
      'sanity',
      'sanity/i18n',
    ])
    const allowList: ExportRulesAllowList = {
      ...EMPTY,
      duplicates: {sanity: {shared: {reason: 'Re-exported for historical reasons.'}}},
    }
    expect(unallowedViolations(violations, allowList)).toEqual([])
    expect(staleAllowListNames('sanity', [], allowList, ['duplicate'])).toEqual([
      expect.stringContaining('`shared` is in `duplicates` but no longer breaks the rule'),
    ])
  })

  test('the internals entry and its subpaths only take names tagged @internal', () => {
    const internals = file('/lib/internals.d.ts', [
      '/** @internal */',
      'export declare function useInternal(): void',
      '/** @deprecated Use `useInternal`. */',
      'export declare function useOld(): void',
      'export declare function useUntagged(): void',
    ])
    const rules = (entry: string) =>
      findViolations(entry, 'internal', collectExports(internals))
        .filter(({rule}) => rule === 'not-internal-on-internals')
        .map(({name}) => name)
    expect(rules(INTERNALS_ENTRY), 'a declaration without a tag counts as @internal').toEqual([
      'useOld',
    ])
    expect(rules('sanity/_internal')).toEqual([])
  })
})

describe('the allow list', () => {
  test('needs a reason and a Linear ticket for every @internal name on a public entry', () => {
    const allowList: ExportRulesAllowList = {
      ...EMPTY,
      internalOnPublicEntries: {
        'sanity': {a: {reason: ' ', ticket: 'SAPP-1'}, b: {reason: 'Why.', ticket: 'later'}},
        'sanity/cli': {c: {reason: 'Why.', ticket: 'SAPP-3'}},
      },
      publicOnInternalEntries: {sanity: {d: {reason: 'Why.'}}},
    }
    expect(checkAllowList(allowList, {'sanity': 'public', 'sanity/cli': 'internal'})).toEqual([
      '`internalOnPublicEntries`: `sanity`: `a` needs a reason.',
      expect.stringContaining('`internalOnPublicEntries`: `sanity`: `b` needs the Linear ticket'),
      expect.stringContaining(
        '`internalOnPublicEntries` lists `sanity/cli`, which is not a declared public entry',
      ),
      expect.stringContaining(
        '`publicOnInternalEntries` lists `sanity`, which is not a declared internal entry',
      ),
    ])
    expect(checkAllowList(EMPTY, {sanity: 'public'})).toEqual([])
  })

  test('takes an optional ticket on the other lists, which has to be a Linear ticket', () => {
    const allowList: ExportRulesAllowList = {
      ...EMPTY,
      publicOnInternalEntries: {
        'sanity/cli': {
          a: {reason: 'Why.', ticket: 'SAPP-1'},
          b: {reason: 'Why.'},
          c: {reason: 'Why.', ticket: 'soon'},
        },
      },
    }
    expect(checkAllowList(allowList, {'sanity/cli': 'internal'})).toEqual([
      expect.stringContaining('`publicOnInternalEntries`: `sanity/cli`: `c` has the ticket `soon`'),
    ])
  })
})

describe('the baseline', () => {
  const finding = (rule: string, entry: string, name: string) => ({
    rule,
    entry,
    name,
    message: `${entry} ${name} breaks ${rule}`,
  })

  test('groups violations by rule and entry, sorted and without repeats', () => {
    expect(
      toBaseline([
        finding('untagged', 'sanity', 'b'),
        finding('untagged', 'sanity', 'a'),
        finding('untagged', 'sanity', 'a'),
        finding('removed-from-public-entry', 'sanity/router', 'c'),
      ]),
    ).toEqual({
      'removed-from-public-entry': {'sanity/router': ['c']},
      'untagged': {sanity: ['a', 'b']},
    })
  })

  test('fails a violation it does not list, and a listed one that no longer happens', () => {
    const baseline = {untagged: {sanity: ['listed', 'fixed']}, duplicate: {sanity: ['other']}}
    const findings = [finding('untagged', 'sanity', 'listed'), finding('untagged', 'sanity', 'new')]
    expect(compareWithBaseline(findings, baseline, {rules: ['untagged']})).toEqual([
      'sanity new breaks untagged',
      expect.stringContaining('`sanity`: `fixed` no longer breaks `untagged`'),
    ])
    expect(
      compareWithBaseline(findings, baseline, {rules: ['untagged'], entry: 'sanity/router'}),
    ).toEqual([])
    expect(compareWithBaseline([], baseline, {rules: ['duplicate']})).toEqual([
      expect.stringContaining('`sanity`: `other` no longer breaks `duplicate`'),
    ])
  })

  test('reports rules the branch does not apply', () => {
    expect(unknownBaselineRules({untagged: {}, renamed: {}}, ['untagged'])).toEqual([
      expect.stringContaining('lists `renamed`, which this branch does not apply'),
    ])
  })
})

describe('the internals contract', () => {
  const build = (entries: Record<string, Record<string, 'value' | 'type'>>) =>
    new Map(
      Object.entries(entries).map(([entry, names]) => [entry, new Map(Object.entries(names))]),
    )

  test('is the internals entries of a build, by entry and name, sorted', () => {
    expect(
      toContract(
        build({
          [`${INTERNALS_ENTRY}/structure`]: {useThing: 'value', Thing: 'type'},
          [INTERNALS_ENTRY]: {b: 'value', a: 'type'},
          sanity: {publicName: 'value'},
        }),
      ),
    ).toEqual({
      [INTERNALS_ENTRY]: {a: 'type', b: 'value'},
      [`${INTERNALS_ENTRY}/structure`]: {Thing: 'type', useThing: 'value'},
    })
  })

  test('v7 exports at least the contract, at the same path and with the same kind, and v6 exactly the contract', () => {
    const contract = {[INTERNALS_ENTRY]: {kept: 'value', moved: 'value', nowType: 'value'}} as const
    const v7 = build({
      [INTERNALS_ENTRY]: {kept: 'value', nowType: 'type', newOnV7: 'value'},
      [`${INTERNALS_ENTRY}/lazy`]: {moved: 'value'},
    })
    const found = (mode: 'exactly' | 'at-least') =>
      findContractViolations(contract, v7, mode).map(
        ({rule, entry, name}) => `${rule} ${entry.slice(INTERNALS_ENTRY.length) || '.'} ${name}`,
      )
    expect(found('at-least')).toEqual(['contract-missing . moved', 'contract-kind . nowType'])
    expect(found('exactly')).toEqual([
      'contract-missing . moved',
      'contract-kind . nowType',
      'contract-extra . newOnV7',
      'contract-extra /lazy moved',
    ])
    expect(formatViolation(findContractViolations(contract, v7, 'at-least')[1]!)).toContain(
      'as a runtime value, which this branch exports there only as a type',
    )
  })
})

describe('the folder of an internals subpath', () => {
  const structure = `${INTERNALS_ENTRY}/structure`
  const files: Record<string, string> = {
    'packages/sanity/package.json': JSON.stringify({
      exports: {
        [`./${structure.slice('sanity/'.length)}`]: {
          monorepo:
            './src/_exports/_dangerously_use_private_internals_that_do_not_follow_semver/structure.ts',
        },
        [`./${INTERNALS_ENTRY.slice('sanity/'.length)}`]: {
          monorepo:
            './src/_exports/_dangerously_use_private_internals_that_do_not_follow_semver.ts',
        },
      },
    }),
    'packages/sanity/src/_exports/_dangerously_use_private_internals_that_do_not_follow_semver/structure.ts':
      [
        "export {useDocumentPane} from '../../structure/panes/document'",
        "export * from '../../structure/components'",
        "export {useCore} from '../../core/hooks'",
        "export {fromPackage} from 'some-package'",
      ].join('\n'),
    'packages/sanity/src/_exports/_dangerously_use_private_internals_that_do_not_follow_semver.ts':
      "export {useCore} from '../core/hooks'",
    'packages/sanity/src/structure/panes/document/index.ts':
      "import {useDocumentPane} from './useDocumentPane'\nexport {useDocumentPane}",
    'packages/sanity/src/structure/panes/document/useDocumentPane.ts':
      'export function useDocumentPane() {}',
    'packages/sanity/src/structure/components/index.ts': 'export function Pane() {}',
    'packages/sanity/src/core/hooks.ts': 'export function useCore() {}',
  }
  const origins = readSourceOrigins(
    (repoPath) => files[repoPath] ?? null,
    () => true,
  )

  test('a name is traced to the module that declares it, through re-exports, imports and star exports', () => {
    expect(Object.fromEntries(origins.get(structure)!)).toEqual({
      useDocumentPane: 'packages/sanity/src/structure/panes/document/useDocumentPane.ts',
      Pane: 'packages/sanity/src/structure/components/index.ts',
      useCore: 'packages/sanity/src/core/hooks.ts',
      fromPackage: null,
    })
  })

  test('fails a name declared outside the folder, and leaves the entries without one alone', () => {
    const violations = findNamesOutsideFolder(origins)
    expect(
      violations.map(({entry, name}) => `${entry === structure ? 'structure' : entry} ${name}`),
    ).toEqual(['structure useCore', 'structure fromPackage'])
    expect(formatViolation(violations[0]!)).toContain(
      'which `packages/sanity/src/core/hooks.ts` declares. `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/structure` exports only what `packages/sanity/src/structure/` declares',
    )
  })
})

describe('the tag comparison between the majors', () => {
  const levels = (entries: Record<string, Record<string, ReleaseTag>>): ReleaseLevels =>
    new Map(
      Object.entries(entries).map(([entry, names]) => [entry, new Map(Object.entries(names))]),
    )

  test('a release level is the narrowest of its declarations, @internal wins and no release tag counts as @internal', () => {
    const tags = (...names: string[]) => new Set(names)
    expect(releaseLevel([tags('public')])).toBe('public')
    expect(releaseLevel([tags('beta', 'hidden')])).toBe('beta')
    expect(releaseLevel([tags('beta', 'internal')])).toBe('internal')
    expect(releaseLevel([tags('deprecated')])).toBe('internal')
    expect(releaseLevel([tags('public'), tags()])).toBe('internal')
    expect(releaseLevel([])).toBe('internal')
  })

  test('reports a narrower tag on v7, and lets v7 graduate an export', () => {
    const v6 = levels({
      sanity: {demoted: 'public', graduated: 'internal', same: 'beta', narrowed: 'beta'},
    })
    const v7 = levels({
      sanity: {graduated: 'beta', same: 'beta', narrowed: 'alpha', newOnV7: 'internal'},
      [`${INTERNALS_ENTRY}/2`]: {demoted: 'internal'},
    })
    const violations = findTagDemotions(v6, v7)
    expect(violations.map(({name, other, tags}) => `${name} ${other} -> ${tags[0]}`)).toEqual([
      'narrowed beta -> alpha',
      'demoted public -> internal',
    ])
    expect(formatViolation(violations[1]!)).toBe(
      `\`demoted\` is @public on v6 and @internal on v7 (\`${INTERNALS_ENTRY}/2\`). v7 may graduate an export to a wider release tag, never narrow one: tag it at least @public on v7, or keep v6's tag.`,
    )
  })

  test('compares the copies at an entry both majors export a name from, so another entry neither hides nor fakes a demotion', () => {
    const v6 = levels({
      sanity: {narrowedHere: 'public', aliased: 'public'},
      [INTERNALS_ENTRY]: {narrowedHere: 'internal'},
    })
    const v7 = levels({
      sanity: {narrowedHere: 'beta', aliased: 'public'},
      [INTERNALS_ENTRY]: {narrowedHere: 'internal', aliased: 'internal'},
    })
    expect(
      findTagDemotions(v6, v7).map(
        ({entry, name, other, tags}) => `${entry} ${name} ${other} -> ${tags[0]}`,
      ),
    ).toEqual(['sanity narrowedHere public -> beta'])
  })

  test('does not compare copies on the internals entries, or on the entries no tag rule applies to', () => {
    const v6 = levels({
      'sanity': {movedToInternals: 'public'},
      [`${INTERNALS_ENTRY}/lazy`]: {samePath: 'beta', movedWithin: 'beta'},
      'sanity/_singletons': {singleton: 'beta'},
      'sanity/_unstable-embedded': {embedded: 'public'},
    })
    const v7 = levels({
      [INTERNALS_ENTRY]: {movedToInternals: 'internal', movedWithin: 'internal'},
      [`${INTERNALS_ENTRY}/lazy`]: {samePath: 'internal'},
      'sanity/_singletons': {singleton: 'internal'},
      'sanity/_unstable-embedded': {embedded: 'internal'},
    })
    expect(
      findTagDemotions(v6, v7).map(
        ({entry, name, other, tags}) => `${entry} ${name} ${other} -> ${tags[0]}`,
      ),
    ).toEqual([`${INTERNALS_ENTRY} movedToInternals public -> internal`])
  })

  test('a function declared after an interface or namespace of its name keeps its own tags', () => {
    const files: Record<string, string> = {
      'packages/sanity/package.json': JSON.stringify({
        exports: {'.': {monorepo: './src/_exports/index.ts'}},
      }),
      'packages/sanity/src/_exports/index.ts': "export {Merged, Spaced} from '../core/merged'",
      'packages/sanity/src/core/merged.ts': [
        '/** @public */',
        'export interface Merged {}',
        '/** @internal */',
        'export function Merged() {}',
        '/** @public */',
        'export namespace Spaced {}',
        '/** @internal */',
        'export function Spaced() {}',
      ].join('\n'),
    }
    expect(
      Object.fromEntries(
        readSourceReleaseLevels(
          (repoPath) => files[repoPath] ?? null,
          () => true,
        ).get('sanity')!,
      ),
    ).toEqual({Merged: 'internal', Spaced: 'internal'})
  })

  test('source tags are read where the name is declared, and an overloaded implementation does not count', () => {
    const files: Record<string, string> = {
      'packages/sanity/package.json': JSON.stringify({
        exports: {'.': {monorepo: './src/_exports/index.ts'}},
      }),
      'packages/sanity/src/_exports/index.ts': [
        "export {useThing, type Thing as Renamed} from '../core/thing'",
        "export * from '../core/more'",
        "export type {SchemaType} from '@sanity/types'",
      ].join('\n'),
      'packages/sanity/src/core/thing.ts': [
        '/** @beta */',
        'export function useThing(a: string): void',
        '/** @beta */',
        'export function useThing(a: number): void',
        'export function useThing(a: unknown) {}',
        '/** @internal */',
        'export interface Thing {}',
      ].join('\n'),
      'packages/sanity/src/core/more.ts': 'export const untagged = 1',
      'packages/@sanity/types/package.json': JSON.stringify({
        name: '@sanity/types',
        exports: {'.': {monorepo: './src/index.ts'}},
      }),
      'packages/@sanity/types/src/index.ts': '/** @public */\nexport interface SchemaType {}',
    }
    expect(
      Object.fromEntries(
        readSourceReleaseLevels(
          (repoPath) => files[repoPath] ?? null,
          () => true,
        ).get('sanity')!,
      ),
    ).toEqual({useThing: 'beta', Renamed: 'internal', untagged: 'internal'})
  })
})

describe('the two copies of the internals contract', () => {
  const contract = {[INTERNALS_ENTRY]: {b: 'type', a: 'value'}} as const
  const reordered = {[INTERNALS_ENTRY]: {a: 'value', b: 'type'}} as const

  test('match as soon as either branch has one', () => {
    expect(compareContracts(null, null)).toBe('not-frozen')
    expect(compareContracts(contract, reordered), 'key order does not matter').toBe('same')
    expect(compareContracts(null, contract)).toBe('missing-here')
    expect(compareContracts(contract, null)).toBe('missing-there')
    expect(compareContracts(contract, {[INTERNALS_ENTRY]: {a: 'value'}})).toBe('differs')
  })

  test('block a release when they do not', () => {
    expect(contractProblem('not-frozen', 'origin/main')).toBeNull()
    expect(contractProblem('same', 'origin/main')).toBeNull()
    expect(contractProblem('missing-here', 'origin/main')).toBe(
      "origin/main has packages/@repo/test-dts-exports/export-rules/internals-contract.json and this branch does not, so this branch's contract rules do not run. Copy the file here unchanged.",
    )
    expect(contractProblem('missing-there', 'origin/main')).toContain('origin/main does not')
    expect(contractProblem('differs', 'origin/main')).toContain("differs from origin/main's copy")
  })
})

describe('CONTRACT_FROZEN', () => {
  const contract = {[INTERNALS_ENTRY]: {a: 'value'}} as const

  test('agrees with whether the branch has the contract file, both ways', () => {
    expect(checkContractFrozen(false, null)).toEqual([])
    expect(checkContractFrozen(true, contract)).toEqual([])
    expect(checkContractFrozen(true, null)).toEqual([
      expect.stringContaining('CONTRACT_FROZEN is true in export-rules/entries.ts, and'),
    ])
    expect(checkContractFrozen(false, contract)).toEqual([
      expect.stringContaining('Set it to true in the commit that adds the file'),
    ])
  })
})
