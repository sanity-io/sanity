import {describe, expect, test} from 'vitest'

import {
  findDroppedInternals,
  findUnrecordedInternals,
  growFloor,
} from '../export-rules/internalsFloor'

const LAZY = 'sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy'
const surface = (names: Record<string, 'value' | 'type'>) =>
  new Map([[LAZY, new Map(Object.entries(names))]])

describe('the internals floor', () => {
  const floor = {[LAZY]: {useKept: 'value', useMoved: 'value', Props: 'type'}} as const

  test('fails for a name that left its internals entry or became only a type there', () => {
    expect(findDroppedInternals(floor, surface({useKept: 'type', Props: 'value'}))).toEqual([
      `${LAZY}: useKept is only a type now`,
      `${LAZY}: useMoved`,
    ])
  })

  test('lists names the floor does not have yet, and growing it keeps every name it had', () => {
    const built = surface({useKept: 'value', Props: 'value', useNew: 'type'})
    expect(findUnrecordedInternals(floor, built)).toEqual([`${LAZY}: useNew`])
    expect(growFloor(floor, built)).toEqual({
      [LAZY]: {Props: 'value', useKept: 'value', useMoved: 'value', useNew: 'type'},
    })
  })
})
