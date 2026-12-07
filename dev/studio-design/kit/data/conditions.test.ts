import {describe, expect, test} from 'vitest'

import {readConditions, readDefinitions} from './conditions'
import broken from './fixtures/broken-shapes.json'
import mixed from './fixtures/mixed-shapes.json'

describe('readConditions', () => {
  test('reads main’s keyed list as is', () => {
    const result = readConditions([{_key: 'a', name: 'audience', value: 'members'}])
    expect(result.shape).toBe('list')
    expect(result.conditions).toEqual([
      {_key: 'a', _type: 'condition', name: 'audience', value: 'members'},
    ])
    expect(result.problems).toEqual([])
  })

  test('turns the older object into the list', () => {
    const result = readConditions({audience: 'members', locale: 'de-DE'})
    expect(result.shape).toBe('object')
    expect(result.conditions.map((c) => [c.name, c.value])).toEqual([
      ['audience', 'members'],
      ['locale', 'de-DE'],
    ])
  })

  test('reports an unknown shape instead of throwing', () => {
    expect(readConditions('audience=members')).toMatchObject({shape: 'unknown', conditions: []})
  })

  test('no conditions is empty, not a problem', () => {
    expect(readConditions(undefined)).toEqual({conditions: [], shape: 'empty', problems: []})
  })
})

describe('fixtures', () => {
  test.each([mixed, broken])('$name reports $expectProblems problems', (fixture) => {
    const report = readDefinitions(fixture.documents)
    expect(report.total).toBe(fixture.documents.length)
    expect(report.withProblems.length).toBe(fixture.expectProblems)
  })

  test('both shapes come out in the list shape', () => {
    const report = readDefinitions(mixed.documents)
    expect(report.byShape).toMatchObject({list: 2, object: 2})
    for (const d of report.definitions) {
      expect(Array.isArray(d.conditions)).toBe(true)
    }
  })
})
