import {describe, expect, it} from 'vitest'

import {
  clearTourSeen,
  getTourSeenKey,
  isTourSeen,
  markTourSeen,
  type TourSeenStorage,
} from '../seenState'

function createStorage(): TourSeenStorage & {data: Map<string, string>} {
  const data = new Map<string, string>()
  return {
    data,
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => {
      data.set(key, value)
    },
    removeItem: (key) => {
      data.delete(key)
    },
  }
}

describe('tour seen state', () => {
  it('stores seen tours under sanity-studio:tours:seen:<id>', () => {
    expect(getTourSeenKey('my-tour')).toBe('sanity-studio:tours:seen:my-tour')
    const storage = createStorage()
    expect(isTourSeen('my-tour', storage)).toBe(false)
    markTourSeen('my-tour', storage)
    expect(storage.data.has('sanity-studio:tours:seen:my-tour')).toBe(true)
    expect(isTourSeen('my-tour', storage)).toBe(true)
    clearTourSeen('my-tour', storage)
    expect(isTourSeen('my-tour', storage)).toBe(false)
  })

  it('reads a seen tour from storage written by an earlier page load', () => {
    const storage = createStorage()
    storage.setItem(getTourSeenKey('earlier'), '2026-01-01T00:00:00.000Z')
    expect(isTourSeen('earlier', storage)).toBe(true)
  })

  it('remembers a seen tour for the page load when there is no storage', () => {
    expect(isTourSeen('no-storage', null)).toBe(false)
    markTourSeen('no-storage', null)
    expect(isTourSeen('no-storage', null)).toBe(true)
    clearTourSeen('no-storage', null)
    expect(isTourSeen('no-storage', null)).toBe(false)
  })

  it('does not throw when storage throws', () => {
    const throwing: TourSeenStorage = {
      getItem: () => {
        throw new Error('blocked')
      },
      setItem: () => {
        throw new Error('blocked')
      },
      removeItem: () => {
        throw new Error('blocked')
      },
    }
    expect(isTourSeen('blocked', throwing)).toBe(false)
    expect(() => markTourSeen('blocked', throwing)).not.toThrow()
    // The in-memory record still holds
    expect(isTourSeen('blocked', throwing)).toBe(true)
    expect(() => clearTourSeen('blocked', throwing)).not.toThrow()
  })
})
