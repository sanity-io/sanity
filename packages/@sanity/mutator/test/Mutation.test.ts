import {expect, test} from 'vitest'

import {Mutation} from '../src/document/Mutation'

test('updates _updatedAt when there is a timestamp', () => {
  const timestamp = '2017-05-02T11:56:00.643Z'
  const mutation = new Mutation({
    mutations: [{patch: {id: '1', set: {value: 'banana'}}}],
    timestamp,
  })
  const doc = mutation.apply({_id: '1', _type: 'test'})
  expect(doc?._updatedAt).toBe(timestamp)
})

test('does not update _updatedAt when there is no timestamp', () => {
  const timestamp = '2017-05-02T11:56:00.643Z'
  const mutation = new Mutation({
    mutations: [{patch: {id: '1', set: {value: 'banana'}}}],
  })
  const doc = mutation.apply({_id: '1', _type: 'test', _updatedAt: timestamp})
  expect(doc?._updatedAt).toBe(timestamp)
})

test('skips a patch when there is no document to apply it to', () => {
  const mutation = new Mutation({
    mutations: [{patch: {id: '1', set: {value: 'banana'}}}],
  })

  // A pending patch can be rebased onto a deleted document (the draft is removed by the publish
  // it raced with). The server drops such a patch, so the local model must not throw.
  expect(mutation.apply(null)).toBeNull()
})
