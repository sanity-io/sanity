import {describe, expect, test} from 'vitest'

import {setAtPath} from '../stateTreeHelper'
import {type StateTree} from '../types/state'

describe('setAtPath', () => {
  test('writes the value at the root when the path is empty', () => {
    expect(setAtPath(undefined, [], true)).toEqual({value: true})
  })

  test('keeps existing children when replacing the root value', () => {
    const tree: StateTree<boolean> = {
      value: true,
      children: {title: {value: false}},
    }

    expect(setAtPath(tree, [], false)).toEqual({
      value: false,
      children: {title: {value: false}},
    })
  })

  test('creates a child for a field name', () => {
    expect(setAtPath(undefined, ['title'], true)).toEqual({
      children: {title: {value: true}},
    })
  })

  test('creates intermediate nodes for a nested path', () => {
    expect(setAtPath(undefined, ['author', 'name'], true)).toEqual({
      children: {
        author: {
          children: {
            name: {value: true},
          },
        },
      },
    })
  })

  test('preserves siblings when writing a second path', () => {
    const withTitle = setAtPath(undefined, ['title'], true)

    expect(setAtPath(withTitle, ['body'], false)).toEqual({
      children: {
        title: {value: true},
        body: {value: false},
      },
    })
  })

  test('does not mutate the tree that was passed in', () => {
    const tree: StateTree<boolean> = {
      children: {title: {value: true}},
    }

    setAtPath(tree, ['body'], false)

    expect(tree).toEqual({children: {title: {value: true}}})
  })

  test('keeps a parent value when writing a nested child', () => {
    const collapsed = setAtPath(undefined, ['author'], true)

    expect(setAtPath(collapsed, ['author', 'name'], false)).toEqual({
      children: {
        author: {
          value: true,
          children: {
            name: {value: false},
          },
        },
      },
    })
  })

  test('stores false rather than dropping it', () => {
    expect(setAtPath(undefined, ['title'], false)).toEqual({
      children: {title: {value: false}},
    })
  })

  test('keys an array item by its _key', () => {
    expect(setAtPath(undefined, [{_key: 'item-1'}], true)).toEqual({
      children: {'item-1': {value: true}},
    })
  })

  test('keys a numeric index as a string', () => {
    expect(setAtPath(undefined, [0], true)).toEqual({
      children: {'0': {value: true}},
    })
  })

  test('treats a numeric index and a field of the same digits as the same child', () => {
    const byIndex = setAtPath(undefined, ['items', 0], true)

    expect(setAtPath(byIndex, ['items', '0'], false)).toEqual({
      children: {
        items: {
          children: {
            '0': {value: false},
          },
        },
      },
    })
  })

  test('keys a {_key} segment the same as a field of that name', () => {
    const byKey = setAtPath(undefined, [{_key: 'authors'}], true)

    expect(setAtPath(byKey, ['authors'], false)).toEqual({
      children: {authors: {value: false}},
    })
  })

  test.fails('keys a groq-style _key== string segment by the captured key', () => {
    expect(setAtPath(undefined, ['_key=="item-1"'], true)).toEqual({
      children: {'item-1': {value: true}},
    })
  })

  test('writes a field group name as the node value', () => {
    expect(setAtPath(undefined, ['article'], 'seo')).toEqual({
      children: {article: {value: 'seo'}},
    })
  })

  test('overwrites the value at an existing path without dropping siblings', () => {
    const tree = setAtPath(setAtPath(undefined, ['title'], true), ['body'], true)

    expect(setAtPath(tree, ['title'], false)).toEqual({
      children: {
        title: {value: false},
        body: {value: true},
      },
    })
  })
})
