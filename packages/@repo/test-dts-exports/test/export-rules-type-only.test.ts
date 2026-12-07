import {describe, expect, test} from 'vitest'

import {readTypeDeclarations, typeOnlyRemovalReason} from '../export-rules/typeOnly'

const SOURCE = 'packages/sanity/src/core/types.ts'
const ELSEWHERE = 'packages/@sanity/types/src/documents/types.ts'

const v6Files: Record<string, string> = {
  'packages/sanity/package.json': JSON.stringify({
    exports: {'.': {monorepo: './src/_exports/index.ts'}},
  }),
  'packages/sanity/src/_exports/index.ts': [
    "export {type Kept, type Locale} from '../core/types'",
    "export {type Inner as Renamed} from '../core/types'",
  ].join('\n'),
  [SOURCE]: [
    '/** @internal */',
    'export interface Kept {',
    '  id: string',
    '}',
    'export interface Locale {}',
    'export interface Inner {}',
  ].join('\n'),
}
const v6Declarations = readTypeDeclarations(
  (file) => v6Files[file] ?? null,
  () => true,
)

function removalReason(v7Files: Record<string, string>, name = 'Kept') {
  return typeOnlyRemovalReason('sanity', name, v6Declarations('sanity', name), {
    read: (file) => v7Files[file] ?? null,
    files: Object.keys(v7Files),
    deprecations: new Map(),
  })
}

describe('readTypeDeclarations', () => {
  test('follows a rename to the name the declaring module has', () => {
    expect(v6Declarations('sanity', 'Renamed')).toEqual({
      file: SOURCE,
      name: 'Inner',
      texts: ['interface Inner {\n}'],
    })
  })
})

describe('typeOnlyRemovalReason', () => {
  test('keeps a type whose v6 module still declares it', () => {
    expect(removalReason({[SOURCE]: 'export interface Kept {}'})).toBeNull()
    expect(removalReason({[SOURCE]: 'export interface Inner {}'}, 'Renamed')).toBeNull()
  })

  test('keeps a type whose v6 module re-exports it from where v7 declares it now', () => {
    const moved = 'packages/sanity/src/core/moved/index.ts'
    expect(
      removalReason({
        [SOURCE]: "export type {Kept} from './moved'",
        [moved]: 'export interface Kept {}',
      }),
    ).toBeNull()
    expect(
      removalReason({
        [SOURCE]: "export type {Kept} from './moved/index.js'",
        [moved]: 'export interface Kept {}',
      }),
    ).toBeNull()
    expect(
      removalReason({
        [SOURCE]: "export * from './moved'",
        [moved]: 'export type Kept = string',
      }),
    ).toBeNull()
    expect(
      removalReason({
        [SOURCE]: "import {type Renamed as Kept} from './moved'\nexport {type Kept}",
        [moved]: 'export interface Renamed {}',
      }),
    ).toBeNull()
  })

  test('keeps a type its v6 module re-exports from another package', () => {
    expect(removalReason({[SOURCE]: "export type {Kept} from '@sanity/client'"})).toBeNull()
  })

  test('keeps a type v7 declares the same way in another module', () => {
    expect(
      removalReason({
        [ELSEWHERE]: 'export interface Kept {\n  // the id\n  id: string\n}',
      }),
    ).toBeNull()
  })

  test('lets v7 remove a type whose declaration is gone', () => {
    expect(removalReason({[SOURCE]: 'export interface Other {}'})).toBe('declaration-gone')
    expect(removalReason({})).toBe('declaration-gone')
    expect(removalReason({[SOURCE]: 'export interface Renamed {}'}, 'Renamed')).toBe(
      'declaration-gone',
    )
    expect(
      removalReason({
        [SOURCE]: "export * from './moved'",
        'packages/sanity/src/core/moved.ts': 'export interface Other {}',
      }),
    ).toBe('declaration-gone')
  })

  test('lets v7 remove a type when only an unrelated type of that name is left', () => {
    expect(removalReason({[ELSEWHERE]: 'export interface Kept {\n  width: number\n}'})).toBe(
      'declaration-gone',
    )
  })

  test('lets v7 remove an allow-listed type', () => {
    expect(removalReason({[SOURCE]: 'export interface Locale {}'}, 'Locale')).toBe('allow-list')
  })
})
