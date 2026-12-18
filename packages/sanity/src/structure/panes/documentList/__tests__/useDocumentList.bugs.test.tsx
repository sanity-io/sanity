import {act, waitFor} from '@testing-library/react'
import {NEVER, throwError} from 'rxjs'
import {afterEach, describe, expect, it, vi} from 'vitest'

import {answerSearch, book, createListTestClient} from './listTestClient'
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

    const {result} = await renderDocumentList(client, {fakeTimers: true})
    await act(() => vi.advanceTimersByTimeAsync(10_000))

    expect(result.current.canRetry).toBe(false)
    expect(searches()).toHaveLength(1)
  })

  it.fails('stays connected while the results for a new search term load', async () => {
    const {client, setRespond} = createListTestClient({respond: answerSearch([book('dune')])})

    const {result, rerender} = await renderDocumentList(client)
    await waitFor(() => expect(result.current.connected).toBe(true))

    setRespond(() => NEVER)
    rerender({searchQuery: 'dune'})

    expect(result.current.connected).toBe(true)
  })

  it.fails('searches on the API version of the client it is given with the groqLegacy strategy', async () => {
    const {client, searches} = createListTestClient({
      apiVersion: '2021-06-07',
      respond: answerSearch([book('dune')]),
    })

    const {result} = await renderDocumentList(client, {searchStrategy: 'groqLegacy'})
    await waitFor(() => expect(result.current.items).toHaveLength(1))

    expect(searches().map((request) => request.apiVersion)).toEqual(['2021-06-07'])
  })
})
