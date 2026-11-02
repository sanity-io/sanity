import {describe, expect, it} from 'vitest'

import {weakenReferences} from '../weakenReleaseMetadataReferences'

describe('weakenReferences', () => {
  it('makes a reference weak wherever it is in the value', () => {
    expect(
      weakenReferences({
        product: {_type: 'reference', _ref: 'a'},
        aliased: {_type: 'productRef', _ref: 'b'},
        signOff: {owner: {_type: 'reference', _ref: 'c'}},
        related: [{_key: 'k', _type: 'reference', _ref: 'd'}],
      }),
    ).toEqual({
      product: {_type: 'reference', _ref: 'a', _weak: true},
      aliased: {_type: 'productRef', _ref: 'b', _weak: true},
      signOff: {owner: {_type: 'reference', _ref: 'c', _weak: true}},
      related: [{_key: 'k', _type: 'reference', _ref: 'd', _weak: true}],
    })
  })

  it('removes _strengthenOnPublish and keeps the other keys', () => {
    expect(
      weakenReferences({
        releaseType: 'asap',
        product: {
          _type: 'reference',
          _ref: 'a',
          _weak: true,
          _strengthenOnPublish: {type: 'product'},
        },
      }),
    ).toEqual({releaseType: 'asap', product: {_type: 'reference', _ref: 'a', _weak: true}})
  })

  it.each(['image', 'file', 'heroImage'])('leaves the asset of a %s value alone', (_type) => {
    const cover = {_type, asset: {_type: 'reference', _ref: 'image-abc-10x10-png'}}
    expect(weakenReferences({cover})).toEqual({cover})
  })

  it('makes a reference field named asset weak when not on an image or file', () => {
    expect(
      weakenReferences({
        asset: {_type: 'reference', _ref: 'product-1'},
        details: {asset: {_type: 'reference', _ref: 'image-abc-10x10-png'}},
      }),
    ).toEqual({
      asset: {_type: 'reference', _ref: 'product-1', _weak: true},
      details: {
        asset: {_type: 'reference', _ref: 'image-abc-10x10-png', _weak: true},
      },
    })
  })

  it('returns the same value when every reference is already weak', () => {
    const metadata = {note: 'x', tags: ['a'], product: {_type: 'reference', _ref: 'a', _weak: true}}
    expect(weakenReferences(metadata)).toBe(metadata)
  })
})
