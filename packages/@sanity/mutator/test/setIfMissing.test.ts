import {expect, test} from 'vitest'

import {Patcher} from '../src/patch'

test('setIfMissing applies to every target of a union path', () => {
  const before = {_id: 'a', _type: 'test', a: {}}
  const patcher = new Patcher({
    id: 'a',
    setIfMissing: {'a[b,c]': 1},
  })

  expect(patcher.apply(before)).toEqual({_id: 'a', _type: 'test', a: {b: 1, c: 1}})
})
