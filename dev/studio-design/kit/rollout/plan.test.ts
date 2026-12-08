import {describe, expect, test} from 'vitest'

import {
  type Plan,
  PLAN,
  rescope,
  resolveEntry,
  rolloutFor,
  serializePlan,
  validatePlan,
} from './plan'
import {applyChange} from './vitePlugin'

const plan: Plan = {
  milestones: {
    'variants-open-beta': {title: 'Variants open beta', stage: 'open-beta', when: '2026-12-10'},
    'variants-ga': {title: 'Variants GA', stage: 'ga', when: '2027-03-19'},
  },
  options: {
    'c1/b': {target: {milestone: 'variants-open-beta'}, history: []},
  },
}

describe('the plan', () => {
  test('the file is valid and written as serializePlan writes it', () => {
    expect(validatePlan(PLAN)).toEqual([])
  })

  test('a milestone target takes the milestone stage and date', () => {
    expect(rolloutFor('c1/b', plan)?.target).toEqual({
      stage: 'open-beta',
      when: '2026-12-10',
      milestone: {id: 'variants-open-beta', title: 'Variants open beta'},
    })
  })

  test('moving a milestone date moves every option aiming at it', () => {
    const later = {...plan, milestones: {...plan.milestones}}
    later.milestones['variants-open-beta'] = {
      ...plan.milestones['variants-open-beta'],
      when: '2026-12-17',
    }
    expect(resolveEntry(later.options['c1/b'], later).target?.when).toBe('2026-12-17')
  })

  test('the rules', () => {
    const bad: Plan = {
      milestones: {'Bad id': {title: '', stage: 'ga'}},
      options: {
        'x/y': {target: {milestone: 'nope'}, history: []},
        'c1/b': {history: []},
      },
    }
    expect(validatePlan(bad, new Map([['c1/b', {shipped: false}]]))).toEqual([
      'milestone Bad id: id must be lowercase words joined by -',
      'milestone Bad id: needs a title',
      'option x/y: no such option (or a registry letter holds it)',
      'option x/y: no milestone "nope"',
      'option c1/b: empty, remove it',
    ])
  })
})

describe('rescope', () => {
  test('a new stage adds a dated step; the same stage keeps the history', () => {
    const first = rescope(undefined, {stage: 'internal', target: null}, '2026-12-08')
    expect(first).toEqual({stage: 'internal', history: [{stage: 'internal', date: '2026-12-08'}]})
    const retarget = rescope(
      first,
      {stage: 'internal', target: {milestone: 'variants-ga'}},
      '2026-12-09',
    )
    expect(retarget?.history).toHaveLength(1)
    expect(retarget?.target).toEqual({milestone: 'variants-ga'})
  })

  test('going back keeps the note; nothing left removes the entry', () => {
    const at = {
      stage: 'closed-beta' as const,
      history: [{stage: 'closed-beta' as const, date: '2026-12-01' as const}],
    }
    const back = rescope(at, {stage: 'internal', target: null, note: 'Rescoped'}, '2026-12-08')
    expect(back?.history.at(-1)).toEqual({stage: 'internal', date: '2026-12-08', note: 'Rescoped'})
    expect(rescope(at, {stage: null, target: null})).toBeUndefined()
  })

  test('the endpoint refuses to delete a milestone an option aims at', () => {
    expect(applyChange(plan, {milestone: 'variants-open-beta', value: null})).toBe(
      'milestone variants-open-beta is the target of c1/b',
    )
    const next = applyChange(plan, {milestone: 'variants-ga', value: null})
    expect(typeof next !== 'string' && Object.keys(next.milestones)).toEqual(['variants-open-beta'])
  })

  test('serializePlan sorts keys and ends with a newline', () => {
    expect(serializePlan(plan).endsWith('}\n')).toBe(true)
    expect(Object.keys(JSON.parse(serializePlan(plan)).milestones)).toEqual([
      'variants-ga',
      'variants-open-beta',
    ])
  })
})
