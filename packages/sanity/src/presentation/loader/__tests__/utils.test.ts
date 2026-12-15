import {describe, expect, test} from 'vitest'

import {getQueryCacheKey, mapChangedValue} from '../utils'

const unusedContext = {
  cachedDocument: {},
  sourceDocument: {_id: 'article-1', _type: 'article'},
  sourcePath: ['title'],
}

function mapFrom(changedValue: unknown, previousValue: unknown) {
  return mapChangedValue(changedValue, {
    ...unusedContext,
    previousValue,
  })
}

function portableTextBlock(text: string) {
  return {
    _type: 'block',
    _key: 'b1',
    children: [{_type: 'span', _key: 's1', text, marks: [] as string[]}],
    markDefs: [] as {_key: string}[],
    style: 'normal',
  }
}

describe('mapChangedValue', () => {
  test('stringifies a number when the previous query value was a string', () => {
    expect(mapFrom(42, 'count')).toBe('42')
  })

  test('stringifies zero when the previous query value was a string', () => {
    expect(mapFrom(0, 'count')).toBe('0')
  })

  test('returns an empty string when the previous value was a string and the source array is empty', () => {
    expect(mapFrom([], 'body')).toBe('')
  })

  test('converts a portable text array to plain text when the previous value was a string', () => {
    expect(mapFrom([portableTextBlock('Hello')], 'excerpt')).toBe('Hello')
  })

  test('joins portable text blocks with a blank line when converting to plain text', () => {
    expect(
      mapFrom([portableTextBlock('Hello'), {...portableTextBlock('World'), _key: 'b2'}], 'excerpt'),
    ).toBe('Hello\n\nWorld')
  })

  test('converts the array when any item is a portable text block', () => {
    expect(mapFrom(['ignored', portableTextBlock('Kept')], 'excerpt')).toBe('Kept')
  })

  test('returns a non-portable-text array unchanged when the previous value was a string', () => {
    const tags = ['news', 'studio']
    expect(mapFrom(tags, 'label')).toBe(tags)

    const keyed = [{_key: 'a', title: 'One'}]
    expect(mapFrom(keyed, 'label')).toBe(keyed)
  })

  test('returns the changed value unchanged when the previous value was not a string', () => {
    expect(mapFrom(7, 3)).toBe(7)
    expect(mapFrom('next', 3)).toBe('next')

    const next = {title: 'Edited'}
    expect(mapFrom(next, {title: 'Original'})).toBe(next)
    expect(mapFrom([portableTextBlock('Hello')], [{_type: 'block'}])).toEqual([
      portableTextBlock('Hello'),
    ])
    expect(mapFrom('edited', null)).toBe('edited')
    expect(mapFrom('edited', undefined)).toBe('edited')
  })

  test('returns a replacement string unchanged', () => {
    expect(mapFrom('Edited title', 'Original title')).toBe('Edited title')
  })

  test.fails('returns a source array that contains null unchanged when the previous value was a string', () => {
    const changedValue = [null, 'not a block']
    expect(mapFrom(changedValue, 'title')).toBe(changedValue)
  })
})

describe('getQueryCacheKey', () => {
  test('uses an empty variant segment when variant is missing', () => {
    expect(getQueryCacheKey('drafts', undefined, '*', {})).toBe('drafts::*:{}')
  })

  test('treats an empty variant the same as a missing one', () => {
    expect(getQueryCacheKey('drafts', '', '*', {})).toBe(
      getQueryCacheKey('drafts', undefined, '*', {}),
    )
  })

  test('includes the variant id in the key', () => {
    expect(getQueryCacheKey('drafts', 'summer', '*', {})).toBe('drafts:summer:*:{}')
  })

  test('stringifies params with json', () => {
    expect(getQueryCacheKey('published', undefined, '*[_type == $type]', {type: 'article'})).toBe(
      'published::*[_type == $type]:{"type":"article"}',
    )
  })

  test('distinguishes perspectives, including stacked arrays', () => {
    expect(getQueryCacheKey('drafts', undefined, '*', {})).not.toBe(
      getQueryCacheKey('published', undefined, '*', {}),
    )
    expect(getQueryCacheKey(['r1', 'drafts'], undefined, '*', {})).toBe('r1,drafts::*:{}')
  })

  test('distinguishes queries that share a perspective and variant', () => {
    expect(getQueryCacheKey('drafts', 'summer', '*', {})).not.toBe(
      getQueryCacheKey('drafts', 'summer', '*[_id == $id]', {id: 'article-1'}),
    )
  })
})
