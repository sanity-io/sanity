import {describe, expect, it} from 'vitest'

import {createMockVariant} from '../../__fixtures__/createMockVariant'
import {legacyVariantAlphaAudience} from '../../__fixtures__/variants.fixture'
import {normalizeStoredVariant} from '../normalizeStoredVariant'

describe('normalizeStoredVariant', () => {
  it('returns a definition already in the array shape as is', () => {
    const variant = createMockVariant('stored')

    const normalized = normalizeStoredVariant(variant)

    expect(normalized).toBe(variant)
  })

  it('converts legacy object conditions to the array shape', () => {
    expect(normalizeStoredVariant(legacyVariantAlphaAudience)).toMatchObject({
      _id: legacyVariantAlphaAudience._id,
      conditions: [
        {_key: 'audience', name: 'audience', value: 'alpha'},
        {_key: 'locale', name: 'locale', value: 'en-US'},
      ],
    })
  })

  it('derives the same keys every time a legacy definition is normalized', () => {
    const first = normalizeStoredVariant(legacyVariantAlphaAudience)
    const second = normalizeStoredVariant(legacyVariantAlphaAudience)

    expect(second.conditions).toEqual(first.conditions)
  })

  it('converts an empty legacy object to no conditions', () => {
    expect(normalizeStoredVariant({...createMockVariant('stored'), conditions: {}})).toMatchObject({
      conditions: [],
    })
  })
})
