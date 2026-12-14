import {describe, expect, test} from 'vitest'

import {rem} from '../..'

describe('rem', () => {
  test('converts px to rem, so sizes follow the user font size', () => {
    expect(rem(16)).toBe('1rem')
    expect(rem(13)).toBe('0.8125rem')
    expect(rem(-8)).toBe('-0.5rem')
  })

  test('keeps zero as the number zero', () => {
    expect(rem(0)).toBe(0)
  })
})
