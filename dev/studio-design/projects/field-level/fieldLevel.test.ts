import {beforeEach, describe, expect, test} from 'vitest'

import {fieldState, onVariantWrite, ruleFor, type UnsyncedField} from './contract'
import * as lake from './mockLake'

const unsynced = (baseValue: unknown): UnsyncedField => ({
  path: 'title',
  baseRev: 'r1',
  baseValue,
  at: '2026-12-09',
  by: {kind: 'user', id: 'u'},
})

describe('fieldState: the six states', () => {
  const input = {
    path: 'title',
    rule: 'sync' as const,
    unsynced: undefined,
    basePublished: 'A',
    baseCurrent: 'A',
    variantValue: 'A',
  }

  test('synced, and syncs on publish while the base has a draft', () => {
    expect(fieldState(input)).toBe('synced')
    expect(fieldState({...input, baseCurrent: 'B'})).toBe('syncsOnPublish')
  })
  test('changed, then base changed once the base moves on', () => {
    expect(fieldState({...input, unsynced: unsynced('A'), variantValue: 'X'})).toBe('changed')
    expect(fieldState({...input, unsynced: unsynced('old'), variantValue: 'X'})).toBe('baseChanged')
  })
  test('a lock wins; needs value until the variant gives one', () => {
    expect(fieldState({...input, rule: 'lock', unsynced: unsynced('A')})).toBe('locked')
    expect(fieldState({...input, rule: 'needsValue'})).toBe('needsValue')
    expect(fieldState({...input, rule: 'needsValue', unsynced: unsynced('A')})).toBe('changed')
  })
})

describe('policy and writes', () => {
  test('a dimension rule beats a rule for all', () => {
    const policy = [
      {path: 'title', rule: 'lock' as const, scope: {kind: 'all' as const}},
      {
        path: 'title',
        rule: 'needsValue' as const,
        scope: {kind: 'dimension' as const, dimension: 'locale'},
      },
    ]
    expect(ruleFor(policy, 'title', {locale: 'fr'})).toBe('needsValue')
    expect(ruleFor(policy, 'title', {audience: 'vip'})).toBe('lock')
    expect(ruleFor(policy, 'body', {})).toBe('sync')
  })
  test('editing unsyncs; the API default refuses; a lock refuses always', () => {
    const base = {
      path: 'title',
      rule: 'sync' as const,
      alreadyUnsynced: false,
      baseId: 'b',
      baseRev: 'r1',
      baseValue: 'A',
      by: {kind: 'agent' as const, id: 'a'},
      now: 'n',
    }
    expect(onVariantWrite({...base, mode: 'unsync'})).toMatchObject({path: 'title', baseValue: 'A'})
    expect(onVariantWrite({...base, mode: 'reject'})).toMatchObject({code: 'syncedFieldWrite'})
    expect(onVariantWrite({...base, rule: 'lock', mode: 'unsync'})).toMatchObject({
      code: 'fieldLocked',
    })
    expect(onVariantWrite({...base, alreadyUnsynced: true, mode: 'reject'})).toBeNull()
  })
})

describe('the mock lake', () => {
  beforeEach(() => {
    lake.setStorage({getItem: () => null, setItem: () => undefined})
  })

  test('a variant seen first starts with its existing differences unsynced, then edits, re-syncs and locks', () => {
    lake.ensureVariant({
      baseId: 'b',
      baseRev: 'r1',
      variantId: 'v',
      dimensions: {locale: 'fr'},
      paths: ['title', 'body'],
      base: {title: 'A', body: 'x'},
      variant: {title: 'A', body: 'y'},
    })
    expect(lake.unsyncedOf('v', 'body')?.by.id).toBe('migration')
    expect(lake.unsyncedOf('v', 'title')).toBeUndefined()

    expect(
      lake.recordWrite({variantId: 'v', path: 'title', baseRev: 'r1', baseValue: 'A', userId: 'u'}),
    ).toBeNull()
    expect(lake.unsyncedOf('v', 'title')).toBeDefined()

    lake.resync('v', ['title'])
    expect(lake.unsyncedOf('v', 'title')).toBeUndefined()

    lake.setPolicy('b', {path: 'title', rule: 'lock', scope: {kind: 'all'}})
    expect(
      lake.recordWrite({variantId: 'v', path: 'title', baseRev: 'r1', baseValue: 'A', userId: 'u'}),
    ).toMatchObject({code: 'fieldLocked'})
    lake.setPolicy('b', {path: 'title', rule: 'sync', scope: {kind: 'all'}})
    expect(lake.baseData('b').policy).toEqual([])
  })
})

describe('lock with a choice', () => {
  test('lock for new variants only leaves the named variants alone', () => {
    const policy = [
      {path: 'title', rule: 'lock' as const, scope: {kind: 'all' as const}, except: ['v1']},
    ]
    expect(ruleFor(policy, 'title', {}, 'v1')).toBe('sync')
    expect(ruleFor(policy, 'title', {}, 'v2')).toBe('lock')
  })
})

describe('the three states the first pass had', () => {
  const input = {
    path: 'title',
    rule: 'sync' as const,
    basePublished: 'A',
    baseCurrent: 'A',
    variantValue: 'X',
  }
  test('conflict: edited while a base change was on its way', () => {
    const w = onVariantWrite({
      path: 'title',
      rule: 'sync',
      alreadyUnsynced: false,
      mode: 'unsync',
      baseId: 'b',
      baseRev: 'r1',
      baseValue: 'A',
      baseCurrent: 'B',
      by: {kind: 'user', id: 'u'},
      now: 'n',
    })
    expect(w).toMatchObject({pendingBase: 'B'})
    expect(fieldState({...input, unsynced: w as UnsyncedField})).toBe('conflict')
  })
  test('empty on purpose, and re-synced for a moment', () => {
    expect(fieldState({...input, variantValue: '', unsynced: unsynced('A')})).toBe('emptyOnPurpose')
    expect(
      fieldState({...input, variantValue: 'A', unsynced: undefined, resyncedAt: 1000, now: 2000}),
    ).toBe('resynced')
    expect(
      fieldState({...input, variantValue: 'A', unsynced: undefined, resyncedAt: 1000, now: 60000}),
    ).toBe('synced')
  })
})
