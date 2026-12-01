import {expect, test} from 'vitest'

import {type ObjectDiff, diffInput, wrap} from './index'

// Field names are user-defined, so any plain object can contain keys that shadow
// members of `Object.prototype`.
test('diffs objects with fields named like Object prototype members', () => {
  const diff = diffInput(
    wrap({constructor: 'old', hasOwnProperty: 1, toString: 'a'}, null),
    wrap({constructor: 'new', hasOwnProperty: 2, toString: 'b'}, null),
  ) as ObjectDiff<null>

  expect(diff.isChanged).toBe(true)
  expect(diff.fields.constructor).toMatchObject({
    action: 'changed',
    fromValue: 'old',
    toValue: 'new',
  })
  expect(diff.fields.hasOwnProperty).toMatchObject({action: 'changed', fromValue: 1, toValue: 2})
  expect(diff.fields.toString).toMatchObject({action: 'changed', fromValue: 'a', toValue: 'b'})
})
