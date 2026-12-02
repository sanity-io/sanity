import {describe, expect, test} from 'vitest'

import {declarationTexts, typeOnlyRemovalReason} from '../export-rules/typeOnly'

const SOURCE = 'packages/sanity/src/core/types.ts'
const ELSEWHERE = 'packages/@sanity/types/src/documents/types.ts'

function removalReason(
  v7Files: Record<string, string>,
  {name = 'Kept', v6 = 'export interface Kept {\n  id: string\n}'} = {},
) {
  const texts = declarationTexts(() => v6, SOURCE, name)
  return typeOnlyRemovalReason(
    'sanity',
    name,
    {file: SOURCE, name, texts},
    {read: (file) => v7Files[file] ?? null, files: Object.keys(v7Files), deprecations: new Map()},
  )
}

describe('typeOnlyRemovalReason', () => {
  test('keeps a type whose v6 module still declares it', () => {
    expect(removalReason({[SOURCE]: 'export interface Kept {}'})).toBeNull()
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
    expect(removalReason({[SOURCE]: "export type {Kept} from '@sanity/types'"})).toBeNull()
  })

  test('keeps a type v7 declares the same way in another module', () => {
    expect(
      removalReason({
        [ELSEWHERE]: '/** @internal */\nexport interface Kept {\n  // the id\n  id: string\n}',
      }),
    ).toBeNull()
  })

  test('lets v7 remove a type whose declaration is gone', () => {
    expect(removalReason({[SOURCE]: 'export interface Other {}'})).toBe('declaration-gone')
    expect(removalReason({})).toBe('declaration-gone')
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
    expect(
      removalReason(
        {[SOURCE]: 'export interface Locale {}'},
        {name: 'Locale', v6: 'export interface Locale {}'},
      ),
    ).toBe('allow-list')
  })
})
