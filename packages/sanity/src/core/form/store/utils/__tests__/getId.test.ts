import {describe, expect, test} from 'vitest'

import {getId} from '../getId'

describe('getId', () => {
  test('stringifies primitive strings, numbers and booleans', () => {
    expect(getId('title')).toBe('title')
    expect(getId(42)).toBe('42')
    expect(getId(true)).toBe('true')
    expect(getId(false)).toBe('false')
    expect(getId('')).toBe('')
  })

  test('returns the same id for the same primitive value', () => {
    expect(getId('title')).toBe(getId('title'))
    expect(getId(0)).toBe(getId(0))
    expect(getId(false)).toBe(getId(false))
  })

  test('gives undefined a stable id that is distinct from null and from the string undefined', () => {
    expect(getId(undefined)).toBe(getId(undefined))
    expect(getId(undefined)).not.toBe(getId(null))
    expect(getId(undefined)).not.toBe(getId('undefined'))
  })

  test('gives null a stable id that is distinct from the string null', () => {
    expect(getId(null)).toBe(getId(null))
    expect(getId(null)).not.toBe(getId('null'))
  })

  test('returns the same id for the same object or function reference', () => {
    const value = {title: 'a'}
    const fn = () => 'a'

    expect(getId(value)).toBe(getId(value))
    expect(getId(fn)).toBe(getId(fn))
  })

  test('keeps the same id when the object is mutated in place', () => {
    const value = {title: 'a'}
    const id = getId(value)
    value.title = 'b'

    expect(getId(value)).toBe(id)
  })

  test('returns different ids for equal objects that are not the same reference', () => {
    expect(getId({title: 'a'})).not.toBe(getId({title: 'a'}))
    expect(getId(['a'])).not.toBe(getId(['a']))
    expect(getId(() => 'a')).not.toBe(getId(() => 'a'))
  })

  test('does not reuse an object id for a primitive with the same string form', () => {
    expect(getId(0)).not.toBe(getId({}))
    expect(getId('')).not.toBe(getId([]))
  })

  test.fails('gives a number a different id than the string with the same digits', () => {
    expect(getId(0)).not.toBe(getId('0'))
    expect(getId(true)).not.toBe(getId('true'))
    expect(getId(false)).not.toBe(getId('false'))
  })
})
