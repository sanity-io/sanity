import {act} from '@testing-library/react'
import {NEVER, of, throwError} from 'rxjs'
import {afterEach, describe, expect, it, vi} from 'vitest'

import {book, createListTestClient} from './listTestClient'
import {clientError, renderDocumentList} from './renderDocumentList'

afterEach(() => {
  vi.useRealTimers()
  vi.restoreAllMocks()
})

describe('useDocumentList, known bugs', () => {
  it.fails('does not retry a search the API rejects as invalid', async () => {
    const {client, searches} = createListTestClient({
      respond: () => throwError(() => clientError(400)),
    })

    await renderDocumentList(client, {fakeTimers: true})
    await act(() => vi.advanceTimersByTimeAsync(10_000))

    expect(searches()).toHaveLength(1)
  })

  it.fails('stays connected while a new search loads', async () => {
    const {client, setRespond} = createListTestClient({respond: () => of([book('dune')])})

    const {result, rerender} = await renderDocumentList(client, {fakeTimers: true})
    await act(() => vi.advanceTimersByTimeAsync(10))
    expect(result.current.connected).toBe(true)

    setRespond(() => NEVER)
    rerender({searchQuery: 'dune'})
    await act(() => vi.advanceTimersByTimeAsync(10))

    expect(result.current.isLoading).toBe(true)
    expect(result.current.connected).toBe(true)
  })
})
