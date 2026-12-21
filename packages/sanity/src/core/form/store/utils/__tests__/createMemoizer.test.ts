import {type Path} from '@sanity/types'
import {describe, expect, test, vi} from 'vitest'

import {createMemoizer} from '../createMemoizer'

interface Input {
  path: Path
  token: string
}

type Prepare = (input: Input) => {token: string}

const createPrepare = () => vi.fn((input: Input) => ({token: input.token}))

const memoizePrepare = (decorator?: (fn: Prepare) => Prepare) =>
  createMemoizer<Prepare>({
    getPath: (input) => input.path,
    hashInput: (input) => ({token: input.token}),
    decorator,
  })

describe('createMemoizer', () => {
  test('returns the wrapped function result on the first call', () => {
    const prepare = createPrepare()
    const memoized = memoizePrepare()(prepare)

    expect(memoized({path: ['title'], token: 'a'})).toEqual({token: 'a'})
    expect(prepare).toHaveBeenCalledTimes(1)
  })

  test('returns the same result object when path and hash are unchanged', () => {
    const prepare = createPrepare()
    const memoized = memoizePrepare()(prepare)
    const first = memoized({path: ['title'], token: 'a'})
    const second = memoized({path: ['title'], token: 'a'})

    expect(second).toBe(first)
    expect(prepare).toHaveBeenCalledTimes(1)
  })

  test('recomputes when the hash for the same path changes', () => {
    const prepare = createPrepare()
    const memoized = memoizePrepare()(prepare)
    const first = memoized({path: ['title'], token: 'a'})
    const second = memoized({path: ['title'], token: 'b'})

    expect(second).toEqual({token: 'b'})
    expect(second).not.toBe(first)
    expect(prepare).toHaveBeenCalledTimes(2)
    expect(memoized({path: ['title'], token: 'b'})).toBe(second)
  })

  test('keeps caches for different paths independent', () => {
    const prepare = createPrepare()
    const memoized = memoizePrepare()(prepare)
    const title = memoized({path: ['title'], token: 'a'})
    const body = memoized({path: ['body'], token: 'a'})

    expect(title).not.toBe(body)
    expect(memoized({path: ['title'], token: 'a'})).toBe(title)
    expect(memoized({path: ['body'], token: 'a'})).toBe(body)
    expect(prepare).toHaveBeenCalledTimes(2)
  })

  test('treats a numeric index path as distinct from a string field of the same digits', () => {
    const prepare = createPrepare()
    const memoized = memoizePrepare()(prepare)
    const byIndex = memoized({path: ['items', 0], token: 'a'})
    const byName = memoized({path: ['items', '0'], token: 'a'})

    expect(byIndex).not.toBe(byName)
    expect(memoized({path: ['items', 0], token: 'a'})).toBe(byIndex)
    expect(memoized({path: ['items', '0'], token: 'a'})).toBe(byName)
    expect(prepare).toHaveBeenCalledTimes(2)
  })

  test('treats a keyed array item path as distinct from a field of the same name', () => {
    const prepare = createPrepare()
    const memoized = memoizePrepare()(prepare)
    const byKey = memoized({path: [{_key: 'authors'}], token: 'a'})
    const byName = memoized({path: ['authors'], token: 'a'})

    expect(byKey).not.toBe(byName)
    expect(memoized({path: [{_key: 'authors'}], token: 'a'})).toBe(byKey)
    expect(prepare).toHaveBeenCalledTimes(2)
  })

  test('keys the empty path as a single cache slot', () => {
    const prepare = createPrepare()
    const memoized = memoizePrepare()(prepare)
    const first = memoized({path: [], token: 'a'})

    expect(memoized({path: [], token: 'a'})).toBe(first)
    expect(memoized({path: ['title'], token: 'a'})).not.toBe(first)
    expect(prepare).toHaveBeenCalledTimes(2)
  })

  test('does not share cache across memoizer instances', () => {
    const prepare = createPrepare()
    const firstMemoized = memoizePrepare()(prepare)
    const secondMemoized = memoizePrepare()(prepare)
    const first = firstMemoized({path: ['title'], token: 'a'})
    const second = secondMemoized({path: ['title'], token: 'a'})

    expect(second).not.toBe(first)
    expect(prepare).toHaveBeenCalledTimes(2)
  })

  test('passes every call through the decorator while still skipping the wrapped function on a cache hit', () => {
    const order: string[] = []
    const decorator = (fn: Prepare): Prepare => {
      return (input) => {
        order.push('decorator')
        return fn(input)
      }
    }
    const prepare = vi.fn((input: Input) => {
      order.push('prepare')
      return {token: input.token}
    })
    const memoized = memoizePrepare(decorator)(prepare)

    memoized({path: ['title'], token: 'a'})
    memoized({path: ['title'], token: 'a'})

    expect(order).toEqual(['decorator', 'prepare', 'decorator'])
    expect(prepare).toHaveBeenCalledTimes(1)
  })
})
