import {beforeEach, describe, expect, test} from 'vitest'

import {
  fieldState,
  isKeyedArray,
  isOwnItem,
  itemPath,
  itemStates,
  onVariantWrite,
  parseItemPath,
  propagationPlan,
  ruleFor,
  type UnsyncedField,
} from './contract'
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

describe('variation inside a field (DS-FLI)', () => {
  const block = (key: string, text: string) => ({_type: 'block', _key: key, text})
  const base = [block('b1', 'One'), block('b2', 'Two'), block('b3', 'Three')]
  const none = () => undefined

  test('item paths go by _key and come back', () => {
    expect(itemPath('body', 'b2')).toBe('body[_key=="b2"]')
    expect(parseItemPath('body[_key=="b2"]')).toEqual({field: 'body', key: 'b2'})
    expect(parseItemPath('title')).toBeNull()
    expect(isKeyedArray(base)).toBe(true)
    expect(isKeyedArray(['80 recipes'])).toBe(false)
  })

  test('one changed block; the others follow the base', () => {
    const variant = [base[0], block('b2', 'Two, for musicians'), base[2]]
    const rows = itemStates({
      field: 'body',
      rule: 'sync',
      basePublished: base,
      baseCurrent: base,
      variantValue: variant,
      unsyncedOf: (p) =>
        p === itemPath('body', 'b2')
          ? {path: p, baseRev: 'r1', baseValue: base[1], at: '', by: {kind: 'user', id: 'u'}}
          : undefined,
      legacyWhole: false,
    })
    expect(rows.map((r) => [r.key, r.state])).toEqual([
      ['b1', 'synced'],
      ['b2', 'changed'],
      ['b3', 'synced'],
    ])
  })

  test('a block only the variant has, a block new in the base, one removed on purpose', () => {
    const variant = [base[0], block('v1', 'Only for members')]
    const rows = itemStates({
      field: 'body',
      rule: 'sync',
      basePublished: base,
      baseCurrent: base,
      variantValue: variant,
      unsyncedOf: (p) =>
        p === itemPath('body', 'b3')
          ? {path: p, baseRev: 'r1', baseValue: base[2], at: '', by: {kind: 'user', id: 'u'}}
          : undefined,
      legacyWhole: false,
    })
    expect(rows.map((r) => [r.key, r.state])).toEqual([
      ['b1', 'synced'],
      ['v1', 'onlyHere'],
      ['b2', 'newInBase'],
      ['b3', 'emptyOnPurpose'],
    ])
  })

  test('a variant recorded as a whole field reads per item against the base', () => {
    const variant = [base[0], block('b2', 'Changed before item sync'), base[2]]
    const rows = itemStates({
      field: 'body',
      rule: 'sync',
      basePublished: base,
      baseCurrent: base,
      variantValue: variant,
      unsyncedOf: none,
      legacyWhole: true,
    })
    expect(rows.filter((r) => isOwnItem(r.state)).map((r) => r.key)).toEqual(['b2'])
  })

  test('the mock splits a whole-field record into item records', () => {
    lake.setStorage({
      getItem: () => null,
      setItem: () => undefined,
    })
    lake.ensureVariant({
      baseId: 'base',
      baseRev: 'r1',
      variantId: 'v',
      dimensions: {audience: 'musicians'},
      paths: ['body'],
      base: {body: base},
      variant: {body: [base[0], block('b2', 'Mine'), base[2]]},
    })
    expect(lake.unsyncedOf('v', 'body')).toBeDefined()
    lake.splitIntoItems('v', 'body', 'r1', base, [base[0], block('b2', 'Mine'), base[2]])
    expect(lake.unsyncedOf('v', 'body')).toBeUndefined()
    expect(lake.unsyncedOf('v', itemPath('body', 'b2'))?.baseValue).toEqual(base[1])
    expect(lake.unsyncedOf('v', itemPath('body', 'b1'))).toBeUndefined()
  })
})

describe('propagation (on publish, or when someone syncs)', () => {
  const block = (key: string, text: string) => ({_type: 'block', _key: key, text})
  const rec = (path: string): UnsyncedField => ({
    path,
    baseRev: 'r1',
    baseValue: null,
    at: '',
    by: {kind: 'user', id: 'u'},
  })

  test('explicit: a synced field the base moved past reads Base updated', () => {
    const input = {
      path: 'price',
      rule: 'sync' as const,
      unsynced: undefined,
      basePublished: 299,
      baseCurrent: 299,
      variantValue: 349,
    }
    expect(fieldState({...input, propagation: 'explicit'})).toBe('behind')
    expect(fieldState({...input, propagation: 'onPublish'})).toBe('synced')
  })

  test('the plan writes synced fields only, and skips fields that need their own value', () => {
    const plan = propagationPlan({
      paths: ['price', 'promo', 'title'],
      base: {price: 299, promo: 'Base promo', title: 'Base'},
      policy: [{path: 'title', rule: 'needsValue', scope: {kind: 'all'}}],
      variants: [
        {
          id: 'v1',
          doc: {price: 349, promo: 'Mine', title: ''},
          dimensions: {},
          unsynced: [rec('promo')],
        },
        {
          id: 'v2',
          doc: {price: 299, promo: 'Base promo', title: 'x'},
          dimensions: {},
          unsynced: [],
        },
      ],
    })
    expect(plan).toEqual([{variantId: 'v1', set: {price: 299}}])
  })

  test('a block added to the base arrives; the variant keeps its own block and its added one', () => {
    const base = [block('b1', 'One'), block('b2', 'Two'), block('b0', 'New'), block('b3', 'Three')]
    const variant = [
      block('b1', 'One'),
      block('b2', 'Mine'),
      block('v1', 'Only here'),
      block('b3', 'Three'),
    ]
    const plan = propagationPlan({
      paths: ['body'],
      base: {body: base},
      policy: [],
      variants: [
        {id: 'v', doc: {body: variant}, dimensions: {}, unsynced: [rec(itemPath('body', 'b2'))]},
      ],
    })
    expect((plan[0].set.body as {_key: string}[]).map((b) => b._key)).toEqual([
      'b1',
      'b2',
      'v1',
      'b0',
      'b3',
    ])
    expect((plan[0].set.body as {text: string}[])[1].text).toBe('Mine')
  })
})
