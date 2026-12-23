import {describe, expect, it} from 'vitest'

import {sliceString, truncateString} from '../unicodeString'

const FAMILY = '👨‍👨‍👧‍👧'
const FLAG = '🇬🇧'

describe('sliceString', () => {
  it('returns an empty string for an empty input', () => {
    expect(sliceString('', 0, 0)).toBe('')
    expect(sliceString('', 0, 4)).toBe('')
  })

  it('returns the whole string when end is at or past the grapheme count', () => {
    expect(sliceString('abc', 0, 3)).toBe('abc')
    expect(sliceString('abc', 0, 10)).toBe('abc')
  })

  it('slices ASCII graphemes from the start, with end exclusive', () => {
    expect(sliceString('abcdef', 0, 0)).toBe('')
    expect(sliceString('abcdef', 0, 3)).toBe('abc')
  })

  it('keeps a ZWJ family emoji as one grapheme', () => {
    expect(sliceString(FAMILY, 0, 1)).toBe(FAMILY)
    expect(sliceString(`${FAMILY}x`, 0, 1)).toBe(FAMILY)
    expect(sliceString(`${FAMILY}x`, 0, 2)).toBe(`${FAMILY}x`)
  })

  it('keeps a flag emoji as one grapheme', () => {
    expect(sliceString(`${FLAG}x`, 0, 1)).toBe(FLAG)
  })

  it('keeps a combining mark with its base character', () => {
    const acuteE = 'e\u0301'
    expect(sliceString(`${acuteE}x`, 0, 1)).toBe(acuteE)
  })

  it('throws when end is less than start rather than slicing from the tail', () => {
    expect(() => sliceString('abc', 2, 1)).toThrow(/End must be greater than start/)
    expect(() => sliceString('abc', 0, -1)).toThrow(/End must be greater than start/)
  })

  // SAPP-5343: start is only used in the end < start guard, so this always slices from 0
  it.fails('slices from a non-zero start index', () => {
    expect(sliceString('abcdef', 2, 4)).toBe('cd')
    expect(sliceString(`${FAMILY}xy`, 1, 3)).toBe('xy')
  })
})

describe('truncateString', () => {
  it('returns the string unchanged when it is not longer than maxLength', () => {
    expect(truncateString('abc', 3)).toBe('abc')
    expect(truncateString('ab', 3)).toBe('ab')
    expect(truncateString('', 1)).toBe('')
  })

  it('appends an ellipsis after the kept graphemes when the string is longer', () => {
    expect(truncateString('abcdef', 3)).toBe('abc…')
  })

  it('truncates by grapheme, not UTF-16 code unit', () => {
    expect(truncateString(`${FAMILY}xy`, 1)).toBe(`${FAMILY}…`)
    expect(truncateString(`${FAMILY}xy`, 2)).toBe(`${FAMILY}x…`)
  })

  it('returns only an ellipsis when maxLength is 0 and the string is not empty', () => {
    expect(truncateString('a', 0)).toBe('…')
  })
})
