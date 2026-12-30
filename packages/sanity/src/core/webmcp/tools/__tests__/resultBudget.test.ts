import {describe, expect, test} from 'vitest'

import {clipText, fitItems, fitList, paginate, sliceText} from '../resultBudget'

describe('result budget', () => {
  test('marks text that was cut', () => {
    expect(clipText('abcdef', 4)).toBe('abc…')
    expect(clipText('abcd', 4)).toBe('abcd')
  })

  test('keeps the items that fit and says how many there are', () => {
    expect(fitItems(['aa', 'bb', 'cc'], 12)).toEqual(['aa', 'bb'])
    expect(fitList('names', ['aa', 'bb', 'cc'], 12)).toEqual({names: ['aa', 'bb'], namesTotal: 3})
    expect(fitList('names', ['aa'], 12)).toEqual({names: ['aa']})
  })

  test('always moves on to the next page, also when an item is too long', () => {
    expect(paginate(['a'.repeat(50), 'b'], {offset: 0, maxLength: 10})).toEqual({
      items: ['a'.repeat(50)],
      nextOffset: 1,
    })
    expect(paginate(['a', 'b'], {offset: 1, maxLength: 10})).toEqual({items: ['b']})
    expect(paginate(['a', 'b'], {offset: 9, maxLength: 10})).toEqual({items: []})
  })

  test('does not cut a character in half', () => {
    const page = sliceText('ab😀cd', {offset: 0, maxLength: 3})
    expect(page).toEqual({text: 'ab', nextOffset: 2})
    expect(sliceText('ab😀cd', {offset: 2, maxLength: 4})).toEqual({text: '😀cd'})
  })

  test('counts escaped characters towards the length of a page', () => {
    const page = sliceText(`plain ${'"'.repeat(200)}`, {offset: 0, maxLength: 100})
    expect(JSON.stringify(page.text).length - 2).toBeLessThanOrEqual(100)
    expect(page.nextOffset).toBe(page.text.length)
  })
})
