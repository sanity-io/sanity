import {describe, expect, it} from 'vitest'

import {selectEffect} from './selectEffect'

describe('selectEffect', () => {
  it('classifies a changed document _type as a change of object type', () => {
    expect(
      selectEffect({
        fromValue: 'author',
        toValue: 'article',
        upstreamParent: {},
        path: '_type',
      }),
    ).toBe('changeObjectType')
  })

  it('classifies a changed nested _type as a change of object type', () => {
    expect(
      selectEffect({
        fromValue: 'block',
        toValue: 'span',
        upstreamParent: {},
        path: 'body[_key=="a"]._type',
      }),
    ).toBe('changeObjectType')
  })

  it('classifies an unchanged _type as a set', () => {
    expect(
      selectEffect({
        fromValue: 'author',
        toValue: 'author',
        upstreamParent: {},
        path: '_type',
      }),
    ).toBe('set')
  })

  it('classifies a defined-to-undefined transition as an unset, including on a _type path', () => {
    expect(
      selectEffect({
        fromValue: 'author',
        toValue: undefined,
        upstreamParent: {},
        path: '_type',
      }),
    ).toBe('unset')

    expect(
      selectEffect({
        fromValue: 'hello',
        toValue: undefined,
        upstreamParent: ['hello'],
        path: 'title',
      }),
    ).toBe('unset')
  })

  it('classifies an undefined-to-defined transition as an insert when the parent is an array', () => {
    expect(
      selectEffect({
        fromValue: undefined,
        toValue: {_key: 'a', title: 'n'},
        upstreamParent: [{_key: 'a', title: 'n'}],
        path: '[_key=="a"]',
      }),
    ).toBe('insert')
  })

  it('classifies an undefined-to-defined transition as a set when the parent is not an array', () => {
    expect(
      selectEffect({
        fromValue: undefined,
        toValue: 'hello',
        upstreamParent: {title: 'hello'},
        path: 'title',
      }),
    ).toBe('set')
  })

  it('classifies a defined-to-defined transition on an ordinary field as a set', () => {
    expect(
      selectEffect({
        fromValue: 'hello',
        toValue: 'world',
        upstreamParent: {title: 'world'},
        path: 'title',
      }),
    ).toBe('set')
  })

  it('treats null, 0, false and empty string as present values', () => {
    expect(
      selectEffect({
        fromValue: null,
        toValue: undefined,
        upstreamParent: {},
        path: 'maybe',
      }),
    ).toBe('unset')

    expect(
      selectEffect({
        fromValue: 0,
        toValue: undefined,
        upstreamParent: {},
        path: 'count',
      }),
    ).toBe('unset')

    expect(
      selectEffect({
        fromValue: false,
        toValue: undefined,
        upstreamParent: {},
        path: 'flag',
      }),
    ).toBe('unset')

    expect(
      selectEffect({
        fromValue: '',
        toValue: undefined,
        upstreamParent: {},
        path: 'title',
      }),
    ).toBe('unset')

    expect(
      selectEffect({
        fromValue: undefined,
        toValue: 0,
        upstreamParent: [0],
        path: '[0]',
      }),
    ).toBe('insert')
  })

  it('does not treat a path whose last segment is only prefixed by _type as a change of object type', () => {
    expect(
      selectEffect({
        fromValue: 'author',
        toValue: 'article',
        upstreamParent: {},
        path: '_typeName',
      }),
    ).toBe('set')
  })
})
