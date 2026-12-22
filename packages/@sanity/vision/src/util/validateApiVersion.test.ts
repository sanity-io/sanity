import {describe, expect, it} from 'vitest'

import {validateApiVersion} from './validateApiVersion'

describe('validateApiVersion', () => {
  it('accepts v1, vX and their unprefixed spellings', () => {
    expect(validateApiVersion('v1')).toBe(true)
    expect(validateApiVersion('1')).toBe(true)
    expect(validateApiVersion('vX')).toBe(true)
    expect(validateApiVersion('vx')).toBe(true)
    expect(validateApiVersion('X')).toBe(true)
  })

  it('accepts real dates, with or without the v prefix', () => {
    expect(validateApiVersion('v2025-02-19')).toBe(true)
    expect(validateApiVersion('2021-03-25')).toBe(true)
    expect(validateApiVersion('v1999-01-01')).toBe(true)
    expect(validateApiVersion('v2024-12-31')).toBe(true)
    expect(validateApiVersion('v2025-02-19 ')).toBe(true)
  })

  it('rejects an empty or unfinished version', () => {
    expect(validateApiVersion('')).toBe(false)
    expect(validateApiVersion('v')).toBe(false)
    expect(validateApiVersion('v20')).toBe(false)
    expect(validateApiVersion('v2025-02')).toBe(false)
    expect(validateApiVersion('v2025-2-5')).toBe(false)
    expect(validateApiVersion('v2025-02-19-01')).toBe(false)
    expect(validateApiVersion('v2025/02/19')).toBe(false)
    expect(validateApiVersion('latest')).toBe(false)
    expect(validateApiVersion('v2')).toBe(false)
  })

  it('rejects a day the month does not have', () => {
    expect(validateApiVersion('v2025-02-30')).toBe(false)
    expect(validateApiVersion('v2025-02-29')).toBe(false)
    expect(validateApiVersion('v2025-04-31')).toBe(false)
    expect(validateApiVersion('v2025-06-31')).toBe(false)
    expect(validateApiVersion('v2025-09-31')).toBe(false)
    expect(validateApiVersion('v2025-11-31')).toBe(false)
    expect(validateApiVersion('v2025-01-32')).toBe(false)
    expect(validateApiVersion('v2025-01-00')).toBe(false)
  })

  it('accepts the last day of every month', () => {
    const lastDays = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31]
    lastDays.forEach((day, index) => {
      const month = String(index + 1).padStart(2, '0')
      expect(validateApiVersion(`v2025-${month}-${day}`)).toBe(true)
      expect(validateApiVersion(`v2025-${month}-${day + 1}`)).toBe(false)
    })
  })

  it('rejects a month that is not 01 to 12', () => {
    expect(validateApiVersion('v2025-00-10')).toBe(false)
    expect(validateApiVersion('v2025-13-01')).toBe(false)
    expect(validateApiVersion('v2025-99-99')).toBe(false)
  })

  it('accepts February 29th in leap years only', () => {
    expect(validateApiVersion('v2024-02-29')).toBe(true)
    expect(validateApiVersion('v2028-02-29')).toBe(true)
    expect(validateApiVersion('v2000-02-29')).toBe(true)
    expect(validateApiVersion('v2025-02-29')).toBe(false)
    expect(validateApiVersion('v2100-02-29')).toBe(false)
    expect(validateApiVersion('v1900-02-29')).toBe(false)
    expect(validateApiVersion('v2024-02-30')).toBe(false)
  })
})
