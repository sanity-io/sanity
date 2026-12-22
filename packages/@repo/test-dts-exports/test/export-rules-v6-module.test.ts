import {Project} from 'ts-morph'
import {describe, expect, test} from 'vitest'

import {collectExports} from '../export-rules/engine'
import {newestStableVersionOfMajor, readPublishedSurface} from '../export-rules/typeOnly'
import {
  findDifferentRuntimeImplementations,
  findDifferentTypeImplementations,
  findMissingDeprecations,
  findRemovedPublicExports,
  implementationsOf,
  runtimeOrigin,
  withoutTombstoneBlocks,
} from '../export-rules/v6'

const INTERNALS = 'sanity/_dangerously_use_private_internals_that_do_not_follow_semver'

const surface = (entries: Record<string, string[]>) =>
  new Map(Object.entries(entries).map(([entry, names]) => [entry, new Set(names)]))

describe('findRemovedPublicExports', () => {
  const published = {
    version: '6.26.0',
    surface: surface({
      'sanity': ['kept', 'dropped'],
      'sanity/desk': ['gone'],
      [INTERNALS]: ['internalOnly'],
    }),
  }

  test('reports names a public entry drops, and ignores internal entries and additions', () => {
    const base = surface({
      'sanity': ['kept', 'dropped'],
      'sanity/desk': ['gone'],
      [INTERNALS]: ['internalOnly'],
    })
    const current = surface({sanity: ['kept', 'added'], [INTERNALS]: []})
    expect(
      findRemovedPublicExports(base, current, published).map(({entry, name, detail}) => [
        entry,
        name,
        detail,
      ]),
    ).toEqual([
      ['sanity', 'dropped', 'as published `sanity@6.26.0` does, and this branch no longer does'],
      [
        'sanity/desk',
        'gone',
        'as published `sanity@6.26.0` does, and this branch removes the whole entry',
      ],
    ])
  })

  test('lets a name go that only the base branch exports, not the published release', () => {
    const base = surface({'sanity': ['kept', 'dropped', 'unreleased'], 'sanity/desk': ['gone']})
    const current = surface({sanity: ['kept']})
    expect(findRemovedPublicExports(base, current, published).map(({name}) => name)).toEqual([
      'dropped',
      'gone',
    ])
  })

  test('counts the published names of the same entry only', () => {
    const base = surface({'sanity': ['moved'], 'sanity/structure': ['moved']})
    const current = surface({'sanity': [], 'sanity/structure': []})
    const onlyOnStructure = {version: '6.26.0', surface: surface({'sanity/structure': ['moved']})}
    expect(
      findRemovedPublicExports(base, current, onlyOnStructure).map(({entry, name}) => [
        entry,
        name,
      ]),
    ).toEqual([['sanity/structure', 'moved']])
  })
})

describe('newestStableVersionOfMajor', () => {
  const versions = ['6.9.0', '6.26.0', '6.27.0-next.3', '6.10.2', '7.0.0', '7.1.0', '5.20.1']

  test('picks the highest stable version of the major, comparing numerically', () => {
    expect(newestStableVersionOfMajor(versions, 6)).toBe('6.26.0')
  })

  test('ignores a newer major, as when v7 is the `latest` tag', () => {
    expect(newestStableVersionOfMajor(versions, 5)).toBe('5.20.1')
    expect(newestStableVersionOfMajor(versions, 7)).toBe('7.1.0')
  })

  test('skips prereleases, and answers nothing when the major has no stable version', () => {
    expect(newestStableVersionOfMajor(['8.0.0-next.1'], 8)).toBeUndefined()
    expect(newestStableVersionOfMajor(versions, 9)).toBeUndefined()
  })
})

describe('readPublishedSurface', () => {
  test('throws when the registry cannot provide the version', {timeout: 60_000}, () => {
    expect(() => readPublishedSurface('0.0.0-does-not-exist')).toThrow()
  })
})

describe('findMissingDeprecations', () => {
  const project = new Project({useInMemoryFileSystem: true})
  project.getFileSystem().writeFileSync('/packages/sanity/package.json', '{"name": "sanity"}')
  project
    .getFileSystem()
    .writeFileSync('/node_modules/@sanity/types/package.json', '{"name": "@sanity/types"}')
  project.createSourceFile(
    '/node_modules/@sanity/types/index.d.ts',
    '/** @internal */\nexport declare const fromTypes: number',
  )
  const root = project.createSourceFile(
    '/packages/sanity/lib/index.d.ts',
    [
      'export {fromTypes} from "../../../node_modules/@sanity/types/index"',
      '/** @internal */ export declare const removedOnV7: number',
      '/** @internal @deprecated Studio v7 removes this. */ export declare const removedAndDeprecated: number',
      '/** @public */ export declare const movedOnV7: number',
      '/** @public @deprecated Use `sanity/i18n`. */ export declare const movedAndNamed: number',
      '/** @public @deprecated Use the other entry. */ export declare const movedWrongText: number',
      '/** @public @deprecated Use `sanity/i18n/extra`. */ export declare const movedPrefixOnly: number',
      '/** @internal */ export declare const sharedWithInternals: number',
      '/** @public */ export declare const keptOnV7: number',
    ].join('\n'),
  )
  const internals = project.createSourceFile(
    '/packages/sanity/lib/internals.d.ts',
    '/** @internal */ export declare const sharedWithInternals: number',
  )
  const v6 = new Map([
    ['sanity', collectExports(root)],
    [INTERNALS, collectExports(internals)],
  ])
  const v7 = surface({
    'sanity': ['keptOnV7', 'sharedWithInternals'],
    'sanity/i18n': ['movedOnV7', 'movedAndNamed', 'movedWrongText', 'movedPrefixOnly'],
  })

  test('requires @deprecated on what v7 removes, a text naming the entry on what v7 moves, and on what an internals path shares', () => {
    expect(
      Object.fromEntries(findMissingDeprecations(v6, v7).map(({name, detail}) => [name, detail])),
    ).toEqual({
      removedOnV7: 'which v7 no longer exports. Deprecate it and say that v7 removes it.',
      movedOnV7: 'which v7 exports from `sanity/i18n` instead. Deprecate it and name that entry.',
      movedWrongText: 'whose @deprecated text does not name `sanity/i18n`, where v7 exports it.',
      movedPrefixOnly: 'whose @deprecated text does not name `sanity/i18n`, where v7 exports it.',
      sharedWithInternals:
        'which the internals entry also exports. Deprecate this copy and say where the next major has it.',
    })
  })

  test('treats a homonym another v7 entry exports as removed, not moved', () => {
    const byEntry = <T>(entries: Record<string, Record<string, T>>) =>
      new Map(
        Object.entries(entries).map(([entry, names]) => [entry, new Map(Object.entries(names))]),
      )
    expect(
      Object.fromEntries(
        findMissingDeprecations(v6, v7, {
          v6Origins: byEntry({
            sanity: {
              movedOnV7: 'packages/sanity/src/core/i18n/types.ts',
              movedWrongText: 'packages/sanity/src/core/form/lazy.tsx',
              movedPrefixOnly: 'packages/sanity/src/core/history/types.ts',
              movedAndNamed: 'packages/sanity/src/core/store/types.ts',
            },
          }),
          v7Origins: byEntry({
            'sanity/i18n': {
              // the same module: a move
              movedOnV7: 'packages/sanity/src/core/i18n/types.ts',
              // a lazy wrapper the manifest says it moved to: a move
              movedWrongText: 'packages/sanity/src/i18n/lazy.tsx',
              // a homonym the manifest says v7 removed
              movedPrefixOnly: 'packages/sanity/src/i18n/types.ts',
              // a homonym the manifest says nothing about
              movedAndNamed: 'packages/sanity/src/i18n/other.ts',
            },
          }),
          messages: byEntry({
            sanity: {
              movedWrongText: 'Moved to `sanity/i18n`. Import it from code that is loaded lazily.',
              movedPrefixOnly: 'Removed in v7. `sanity/i18n` exports an unrelated type.',
            },
          }),
        }).map(({name, detail}) => [name, detail]),
      ),
    ).toEqual({
      removedOnV7: 'which v7 no longer exports. Deprecate it and say that v7 removes it.',
      movedOnV7: 'which v7 exports from `sanity/i18n` instead. Deprecate it and name that entry.',
      movedWrongText: 'whose @deprecated text does not name `sanity/i18n`, where v7 exports it.',
      sharedWithInternals:
        'which the internals entry also exports. Deprecate this copy and say where the next major has it.',
    })
  })
})

describe('withoutTombstoneBlocks', () => {
  test('drops the inline tombstone blocks of a barrel', () => {
    const read = withoutTombstoneBlocks(() =>
      [
        "export {kept} from './kept'",
        '// <tombstones>',
        'export declare const removed: never',
        '// </tombstones>',
      ].join('\n'),
    )
    expect(read('index.ts')).toBe("export {kept} from './kept'\n")
  })
})

describe('same implementation', () => {
  const project = new Project({useInMemoryFileSystem: true})
  project.getFileSystem().writeFileSync('/lib/package.json', '{"name": "sanity"}')
  project.createSourceFile(
    '/lib/chunk.d.ts',
    [
      '/** @internal */ export declare function useThing(): void',
      '/** @internal */ export interface Thing<T extends object = object> { value: T }',
      '/** @internal */ export interface Other { value: string }',
    ].join('\n'),
  )
  const root = project.createSourceFile(
    '/lib/index.d.ts',
    [
      'import {useThing as useThing$1, type Thing as Thing$1} from "./chunk"',
      '/** @internal @deprecated Moved. */ export declare const useThing: typeof useThing$1',
      '/** @internal @deprecated Moved. */ export type Thing<T extends object = object> = Thing$1<T>',
      '/** @internal */ export interface Other { value: number }',
    ].join('\n'),
  )
  const internals = project.createSourceFile(
    '/lib/internals.d.ts',
    'export {useThing, type Thing, type Other} from "./chunk"',
  )

  test('a deprecated alias stands for the declaration it aliases', () => {
    const [alias] = root.getExportedDeclarations().get('useThing')!
    const [original] = internals.getExportedDeclarations().get('useThing')!
    expect(implementationsOf([alias!])).toEqual([original])
    const [typeAlias] = root.getExportedDeclarations().get('Thing')!
    const [typeOriginal] = internals.getExportedDeclarations().get('Thing')!
    expect(implementationsOf([typeAlias!])).toEqual([typeOriginal])
  })

  test('a type of the same name that is not an alias is a different implementation', () => {
    const entries = new Map([
      ['sanity', {file: root, exports: collectExports(root)}],
      [INTERNALS, {file: internals, exports: collectExports(internals)}],
    ])
    expect(findDifferentTypeImplementations(entries).map(({name}) => name)).toEqual(['Other'])
  })

  test('a binding exported where it is declared is traced too', () => {
    const files: Record<string, string> = {
      'lib/chunk.js': ['export function useThing() {}', 'export const other = 1'].join('\n'),
      'lib/index.js': [
        'export { useThing } from "./chunk.js";',
        'export class Other {}',
        'export const other = 2',
      ].join('\n'),
      'lib/internals.js': 'export { useThing, other } from "./chunk.js";',
    }
    const read = (file: string) => files[file] ?? null
    expect(runtimeOrigin(read, 'lib/index.js', 'useThing')).toBe('lib/chunk.js#useThing')
    expect(runtimeOrigin(read, 'lib/index.js', 'Other')).toBe('lib/index.js#Other')
    const modules = new Map([
      ['sanity', {js: 'lib/index.js', runtimeNames: new Set(['useThing', 'other'])}],
      [INTERNALS, {js: 'lib/internals.js', runtimeNames: new Set(['useThing', 'other'])}],
    ])
    expect(findDifferentRuntimeImplementations(read, modules).map(({name}) => name)).toEqual([
      'other',
    ])
  })

  test('runtime values trace through imports, re-exports and const aliases to one binding', () => {
    const files: Record<string, string> = {
      'lib/chunk.js':
        'function useThing() {}\nconst other = 1\nexport { useThing as a, other as b }',
      'lib/other.js': 'const other = 2\nexport { other as b }',
      'lib/index.js': [
        'import { a as useThing$1 } from "./chunk.js";',
        'import { b as other } from "./other.js";',
        'const useThing = useThing$1;',
        'export { useThing, other };',
      ].join('\n'),
      'lib/internals.js': 'export { a as useThing, b as other } from "./chunk.js";',
    }
    const read = (file: string) => files[file] ?? null
    expect(runtimeOrigin(read, 'lib/index.js', 'useThing')).toBe('lib/chunk.js#useThing')
    expect(runtimeOrigin(read, 'lib/internals.js', 'useThing')).toBe('lib/chunk.js#useThing')
    const modules = new Map([
      ['sanity', {js: 'lib/index.js', runtimeNames: new Set(['useThing', 'other'])}],
      [INTERNALS, {js: 'lib/internals.js', runtimeNames: new Set(['useThing', 'other'])}],
    ])
    expect(
      findDifferentRuntimeImplementations(read, modules).map(({name, detail}) => [name, detail]),
    ).toEqual([
      [
        'other',
        `and \`${INTERNALS}\` exports a different runtime value under that name (lib/other.js#other and lib/chunk.js#other).`,
      ],
    ])
  })
})
