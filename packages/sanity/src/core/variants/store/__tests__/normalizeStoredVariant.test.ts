import {describe, expect, it} from 'vitest'

import {createMockVariant} from '../../__fixtures__/createMockVariant'
import {legacyVariantAlphaAudience} from '../../__fixtures__/variants.fixture'
import {normalizeStoredVariant} from '../normalizeStoredVariant'

describe('normalizeStoredVariant', () => {
  it('returns a definition already in the array shape as is', () => {
    const variant = createMockVariant('stored')

    const normalized = normalizeStoredVariant(variant)

    expect(normalized).toBe(variant)
    expect(normalized.needsMigration).toBeUndefined()
  })

  it('converts legacy object conditions to the array shape and flags the definition', () => {
    expect(normalizeStoredVariant(legacyVariantAlphaAudience)).toMatchObject({
      _id: legacyVariantAlphaAudience._id,
      conditions: [
        {_key: 'audience', condition: 'audience', value: 'alpha'},
        {_key: 'locale', condition: 'locale', value: 'en-US'},
      ],
      needsMigration: true,
    })
  })

  it('derives the same keys every time a legacy definition is normalized', () => {
    const first = normalizeStoredVariant(legacyVariantAlphaAudience)
    const second = normalizeStoredVariant(legacyVariantAlphaAudience)

    expect(second.conditions).toEqual(first.conditions)
  })

  it('treats an empty legacy object as needing migration', () => {
    expect(normalizeStoredVariant({...createMockVariant('stored'), conditions: {}})).toMatchObject({
      conditions: [],
      needsMigration: true,
    })
  })
})
