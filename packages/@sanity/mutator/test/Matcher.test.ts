import {expect, test} from 'vitest'

import {Matcher} from '../src/jsonpath/Matcher'
import {PlainProbe} from '../src/jsonpath/PlainProbe'

// Just a couple of basic tests to check that basic object descent works.
// The real hardcore testing of the matcher is done indirectly in the
// 'patch' test.
test('basic path match', () => {
  const mx = Matcher.fromPath('a.b').setPayload('My Patch')
  const r1: any = mx.match(new PlainProbe({a: {b: 1}}))
  // console.log("r1", JSON.stringify(r1, null, 0))
  expect(r1.leads[0].target.name()).toBe('a')
  expect(r1.delivery).toBe(undefined)
  const r2 = r1.leads[0].matcher.match(new PlainProbe({b: 1}))
  // console.log("r2", JSON.stringify(r2, null, 0), 'wtf')
  expect(r2.leads.length).toBe(0)
  expect(r2.delivery.targets[0].name()).toBe('b')
  expect(r2.delivery.payload).toBe('My Patch')
})

// TODO: Fix recursion
// test('recursive path match', () => {
//   const mx = Matcher.fromPath('..b').setPayload('My Patch')
//   const r1 = mx.match(new PlainProbe({a: {b: 1}}))
//   // console.log("r1", JSON.stringify(r1, null, 0))
//   expect(r1.leads[0].target.name()).toBe('a')
//   expect(r1.delivery).toBeFalsy()
//   const r2 = r1.leads[0].matcher.match(new PlainProbe({b: 1}))
//   // console.log("r2", JSON.stringify(r2, null, 0), 'wtf')
//   expect(r2.leads).toHaveLength(0)
//   expect(r2.delivery?.targets[0].name()).toBe('b')
//   expect(r2.delivery?.payload).toBe('My Patch')
// })

test('recursive path match', () => {
  const mx = Matcher.fromPath('..b').setPayload('My Patch')
  const r1 = mx.match(new PlainProbe({a: {b: 1}}))
  expect(r1.leads).toHaveLength(1)
  expect(r1.leads[0].target.name()).toBe('a')
  expect(r1.delivery).toBeUndefined()

  const r2 = r1.leads[0].matcher.match(new PlainProbe({b: 1}))
  // Recursion keeps looking below the match, so `b` also becomes a lead; what matters here is
  // that the value itself is delivered.
  expect(r2.leads.map((lead) => lead.target.name())).toEqual(['b'])
  expect(r2.delivery?.targets[0].name()).toBe('b')
  expect(r2.delivery?.payload).toBe('My Patch')
})

test('recursive descender found in one branch does not leak to its siblings', () => {
  const mx = Matcher.fromPath('a..deep').setPayload('My Patch')
  const r1 = mx.match(new PlainProbe({a: {deep: 1}, other: {deep: 2}}))

  // Only `a` may be followed; before the recursives list was copied per branch, `other` was
  // followed as well and its `deep` was patched too.
  expect(r1.leads.map((lead) => lead.target.name())).toEqual(['a'])

  const r2 = r1.leads[0].matcher.match(new PlainProbe({deep: 1}))
  expect(r2.delivery?.targets[0].name()).toBe('deep')
})
