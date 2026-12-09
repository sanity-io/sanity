import {describe, expect, it} from 'vitest'

import {getAtKeypath} from '../getAtKeypath'

const document = {
  '_id': 'book-1',
  'reviews': [{_key: 'review-1', title: 'A great read', tags: ['short', 'funny']}],
  'meta.title': 'Dotted',
  'meta': {x: 1},
}

describe('getAtKeypath', () => {
  it('follows the path through objects and arrays', () => {
    expect(getAtKeypath(document, 'reviews.0.title')).toEqual({value: 'A great read'})
    expect(getAtKeypath(document, 'reviews.0.tags.1')).toEqual({value: 'funny'})
    expect(getAtKeypath(document, 'reviews.0')).toEqual({
      value: {_key: 'review-1', title: 'A great read', tags: ['short', 'funny']},
    })
  })

  it('is the whole value for the root', () => {
    expect(getAtKeypath(document, '')).toEqual({value: document})
  })

  it('prefers a key that contains a dot over a nested path', () => {
    expect(getAtKeypath(document, 'meta.title')).toEqual({value: 'Dotted'})
    expect(getAtKeypath(document, 'meta.x')).toEqual({value: 1})
  })

  it('keeps a value that is null or false, and finds nothing past the end', () => {
    expect(getAtKeypath({a: null, b: false}, 'a')).toEqual({value: null})
    expect(getAtKeypath({a: null, b: false}, 'b')).toEqual({value: false})
    expect(getAtKeypath(document, 'reviews.0.title.first')).toBeUndefined()
    expect(getAtKeypath(document, 'reviews.1')).toBeUndefined()
  })
})
