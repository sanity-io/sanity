import {describe, expect, test} from 'vitest'

// Converts an array of simple values (strings, numbers only) to a jsonmatch path string.
import {extractWithPath, arrayToJSONMatchPath} from '../src/jsonpath'

const cases: [any, string][] = [
  [['a', 'b', 'c'], 'a.b.c'],
  [['a', 'b', 5], 'a.b[5]'],
  [[1, 2, 3], '[1][2][3]'],
  [[1, 'foo', 'bar', 4], '[1].foo.bar[4]'],
  [[1, '-foo', 'bar', 4], "[1]['-foo'].bar[4]"],
  [[1, {foo: 'bar'}, 4], '[1][foo=="bar"][4]'],
  [[1, {foo: 'bar', bar: 'baz'}, 4], '[1][foo=="bar"][bar=="baz"][4]'], // future maybe:
  // [[1, [{foo: 'bar'}, {bar: 'baz'}], 4], "[1][foo=='bar'||bar=='baz'][4]"]
  // [[1, {foo: 'bar', bar: 'baz'}, 4], "[1][foo=='bar'&&bar=='baz'][4]"]
  // Keys that are not a plain identifier must stay quoted, or the dot form would
  // read as a nested path (or not parse at all).
  [['foo-bar'], "['foo-bar']"],
  [['foo.bar'], "['foo.bar']"],
  [['foo bar'], "['foo bar']"],
  [['$foo'], "['$foo']"],
  [['foo$bar'], "['foo$bar']"],
  [['foo-bar', 0, 'baz qux'], "['foo-bar'][0]['baz qux']"],
]

describe('cases', () => {
  cases.forEach(([input, expected], i) => {
    test(`case #${i}`, () => {
      expect(arrayToJSONMatchPath(input)).toEqual(expected)
    })
  })
})

describe('round trip', () => {
  test('finds the value behind a key that needs quoting', () => {
    for (const key of ['foo-bar', 'foo.bar', 'foo bar', '$foo', 'foo$bar']) {
      const value = {[key]: 'here'}
      const path = arrayToJSONMatchPath([key])
      const [match] = extractWithPath(path, value)
      expect(match?.value, `${path} should select ${key}`).toBe('here')
    }
  })
})
