import {defineField} from '@sanity/types'
import {expect, test} from 'vitest'

import {collectInput} from '../collectInput'

const fields = [
  defineField({name: 'reason', type: 'string'}),
  defineField({name: 'note', type: 'string'}),
  defineField({name: 'source', type: 'string', readOnly: true}),
  defineField({
    name: 'locked',
    type: 'string',
    readOnly: ({parent}) => parent?.reason === 'legal',
  }),
  defineField({name: 'extra', type: 'string', hidden: ({parent}) => parent?.reason === 'legal'}),
]
const values = {
  _id: 'input',
  _type: 'input',
  source: 'studio',
  locked: 'a',
  extra: 'b',
  note: undefined,
}

test('leaves out what is empty, read-only or not a field', () => {
  expect(collectInput(fields, {values: {...values, reason: 'typo'}, currentUser: null})).toEqual({
    reason: 'typo',
    locked: 'a',
    extra: 'b',
  })
})

test('follows conditions that depend on other fields', () => {
  expect(collectInput(fields, {values: {...values, reason: 'legal'}, currentUser: null})).toEqual({
    reason: 'legal',
  })
})
