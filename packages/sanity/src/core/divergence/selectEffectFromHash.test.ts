import {describe, expect, it} from 'vitest'

import {selectEffectFromHash} from './selectEffectFromHash'
import {hashData} from './utils/hashData'

const PRESENT_A = 'aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa'
const PRESENT_B = 'bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb'
const EMPTY_SHA1 = 'da39a3ee5e6b4b0d3255bfef95601890afd80709'

describe('selectEffectFromHash', () => {
  it('treats the empty SHA-1 used by hashData(undefined) as a missing value', async () => {
    const missing = await hashData(undefined)

    expect(
      selectEffectFromHash({
        fromHash: missing,
        toHash: PRESENT_A,
        upstreamParentIsArray: false,
        path: 'title',
      }),
    ).toBe('set')

    expect(
      selectEffectFromHash({
        fromHash: PRESENT_A,
        toHash: missing,
        upstreamParentIsArray: false,
        path: 'title',
      }),
    ).toBe('unset')

    expect(
      selectEffectFromHash({
        fromHash: missing,
        toHash: PRESENT_A,
        upstreamParentIsArray: true,
        path: '[_key=="a"]',
      }),
    ).toBe('insert')
  })

  it('classifies a changed document _type as a change of object type', () => {
    expect(
      selectEffectFromHash({
        fromHash: PRESENT_A,
        toHash: PRESENT_B,
        upstreamParentIsArray: false,
        path: '_type',
      }),
    ).toBe('changeObjectType')
  })

  it('classifies a changed nested _type as a change of object type', () => {
    expect(
      selectEffectFromHash({
        fromHash: PRESENT_A,
        toHash: PRESENT_B,
        upstreamParentIsArray: false,
        path: 'body[_key=="a"]._type',
      }),
    ).toBe('changeObjectType')
  })

  it('classifies an unchanged _type as a set', () => {
    expect(
      selectEffectFromHash({
        fromHash: PRESENT_A,
        toHash: PRESENT_A,
        upstreamParentIsArray: false,
        path: '_type',
      }),
    ).toBe('set')
  })

  it('classifies a present-to-empty transition as an unset, including on a _type path', () => {
    expect(
      selectEffectFromHash({
        fromHash: PRESENT_A,
        toHash: EMPTY_SHA1,
        upstreamParentIsArray: false,
        path: '_type',
      }),
    ).toBe('unset')

    expect(
      selectEffectFromHash({
        fromHash: PRESENT_A,
        toHash: EMPTY_SHA1,
        upstreamParentIsArray: true,
        path: 'title',
      }),
    ).toBe('unset')
  })

  it('classifies an empty-to-present transition as an insert when the parent is an array', () => {
    expect(
      selectEffectFromHash({
        fromHash: EMPTY_SHA1,
        toHash: PRESENT_A,
        upstreamParentIsArray: true,
        path: '[_key=="a"]',
      }),
    ).toBe('insert')
  })

  it('classifies an empty-to-present transition as a set when the parent is not an array', () => {
    expect(
      selectEffectFromHash({
        fromHash: EMPTY_SHA1,
        toHash: PRESENT_A,
        upstreamParentIsArray: false,
        path: 'title',
      }),
    ).toBe('set')
  })

  it('classifies a present-to-present transition on an ordinary field as a set', () => {
    expect(
      selectEffectFromHash({
        fromHash: PRESENT_A,
        toHash: PRESENT_B,
        upstreamParentIsArray: false,
        path: 'title',
      }),
    ).toBe('set')
  })

  it('does not treat a path whose last segment is only prefixed by _type as a change of object type', () => {
    expect(
      selectEffectFromHash({
        fromHash: PRESENT_A,
        toHash: PRESENT_B,
        upstreamParentIsArray: false,
        path: '_typeName',
      }),
    ).toBe('set')
  })
})
