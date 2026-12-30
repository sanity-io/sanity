import {describe, expect, test} from 'vitest'

import {getUnionTypeProjection} from './unionTypeQuery'

describe('getUnionTypeProjection', () => {
  test('top-level array item', () => {
    expect(getUnionTypeProjection('sections[_key=="a"]', 0)).toBe(
      '"0": sections[_key=="a"][0]._type',
    )
  })

  test('item of an array nested in an array item', () => {
    expect(getUnionTypeProjection('sections[_key=="a"].columns[_key=="b"]', 1)).toBe(
      '"1": sections[_key=="a"][0].columns[_key=="b"][0]._type',
    )
  })

  test('deeper nesting with object fields in between', () => {
    expect(
      getUnionTypeProjection('sections[_key=="a"].layout.columns[_key=="b"].items[_key=="c"]', 2),
    ).toBe('"2": sections[_key=="a"][0].layout.columns[_key=="b"][0].items[_key=="c"][0]._type')
  })

  test('single-quoted keys', () => {
    expect(getUnionTypeProjection("sections[_key=='a'].columns[_key=='b']", 0)).toBe(
      "\"0\": sections[_key=='a'][0].columns[_key=='b'][0]._type",
    )
  })

  test('double-quoted key containing a single quote', () => {
    expect(getUnionTypeProjection(`sections[_key=="a'b"].columns[_key=="c"]`, 0)).toBe(
      `"0": sections[_key=="a'b"][0].columns[_key=="c"][0]._type`,
    )
  })

  test('single-quoted key containing a double quote', () => {
    expect(getUnionTypeProjection(`sections[_key=='a"b'].columns[_key=='c']`, 0)).toBe(
      `"0": sections[_key=='a"b'][0].columns[_key=='c'][0]._type`,
    )
  })
})
