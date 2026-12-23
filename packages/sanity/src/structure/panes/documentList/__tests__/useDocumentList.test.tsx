import {act} from '@testing-library/react'
import {Subject, throwError} from 'rxjs'
import {afterEach, describe, expect, it, vi} from 'vitest'

import {answerSearch, book, books, createListTestClient, reconnect, welcome} from './listTestClient'
import {clientError, renderDocumentList} from './renderDocumentList'

const settle = () => act(() => vi.advanceTimersByTimeAsync(10))

function failSearchesWith(error: Error) {
  return () => throwError(() => error)
}

afterEach(() => {
  vi.useRealTimers()
  vi.restoreAllMocks()
})

describe('useDocumentList', () => {
  it('shows one row per document, preferring the draft, then the published, then a version', async () => {
    const {client} = createListTestClient({
      respond: answerSearch([
        book('versions.rel.only-in-release'),
        book('with-draft'),
        book('drafts.with-draft'),
        book('versions.rel.with-draft'),
        book('versions.rel.with-published'),
        book('with-published'),
      ]),
    })

    const {result} = await renderDocumentList(client, {fakeTimers: true})
    await settle()

    expect(result.current.isLoading).toBe(false)
    expect(result.current.items.map((item) => item._id)).toEqual([
      'versions.rel.only-in-release',
      'drafts.with-draft',
      'with-published',
    ])
  })

  describe('paging', () => {
    it('shows the first 100 documents, then the full list when the end is reached', async () => {
      const fullList = new Subject<ReturnType<typeof books>>()
      const firstPage = answerSearch(books(150))
      const {client} = createListTestClient({
        respond: (request) =>
          Number(request.params.__limit) > 101 ? fullList : firstPage(request),
      })

      const {result} = await renderDocumentList(client, {fakeTimers: true})
      await settle()
      expect(result.current.items).toHaveLength(100)

      act(() => result.current.onLoadFullList())
      await settle()
      expect(result.current.isLoadingFullList).toBe(true)
      expect(result.current.items).toHaveLength(100)

      act(() => fullList.next(books(150)))
      await settle()
      expect(result.current.items).toHaveLength(150)
      expect(result.current.isLoadingFullList).toBe(false)
    })

    it('loads nothing more at the end of a list that fits on the first page', async () => {
      const {client} = createListTestClient({respond: answerSearch(books(40))})

      const {result} = await renderDocumentList(client, {fakeTimers: true})
      await settle()

      act(() => result.current.onLoadFullList())

      expect(result.current.isLoadingFullList).toBe(false)
      await settle()
      expect(result.current.items).toHaveLength(40)
    })
  })

  describe('connection', () => {
    it('lists the documents but reports no connection when the listener is unavailable', async () => {
      const {client, latestConnection} = createListTestClient({
        welcomeOnConnect: false,
        respond: answerSearch([book('dune')]),
      })

      const {result} = await renderDocumentList(client, {fakeTimers: true})
      act(() => latestConnection()?.next(reconnect))
      await settle()

      expect(result.current.isLoading).toBe(false)
      expect(result.current.connected).toBe(false)
      expect(result.current.items.map((item) => item._id)).toEqual(['dune'])
    })

    it('keeps its rows and reports no connection while a live listener reconnects', async () => {
      const {client, latestConnection} = createListTestClient({
        respond: answerSearch([book('dune')]),
      })

      const {result} = await renderDocumentList(client, {fakeTimers: true})
      await settle()
      expect(result.current.connected).toBe(true)

      act(() => latestConnection()?.next(reconnect))
      await settle()

      expect(result.current.connected).toBe(false)
      expect(result.current.items.map((item) => item._id)).toEqual(['dune'])
    })

    it('is connected once the listener welcomes it', async () => {
      const {client, latestConnection} = createListTestClient({
        welcomeOnConnect: false,
        respond: answerSearch([book('dune')]),
      })

      const {result} = await renderDocumentList(client, {fakeTimers: true})
      act(() => latestConnection()?.next(welcome))
      await settle()

      expect(result.current.connected).toBe(true)
      expect(result.current.items.map((item) => item._id)).toEqual(['dune'])
    })
  })

  describe('errors', () => {
    it('reports a failed search that can be retried, and retries it automatically', async () => {
      const {client, setRespond} = createListTestClient({
        respond: failSearchesWith(clientError(403)),
      })

      const {result} = await renderDocumentList(client, {fakeTimers: true})
      await settle()

      expect(result.current.error).toBeInstanceOf(Error)
      expect(result.current.items).toEqual([])
      expect(result.current.canRetry).toBe(true)
      expect(result.current.autoRetry).toBe(true)
      expect(result.current.isRetrying).toBe(false)

      setRespond(answerSearch([book('dune')]))
      await act(() => vi.advanceTimersByTimeAsync(5_000))

      expect(result.current.error).toBeNull()
      expect(result.current.items.map((item) => item._id)).toEqual(['dune'])
    })

    it('retries at once when asked to', async () => {
      const {client, setRespond} = createListTestClient({
        respond: failSearchesWith(clientError(403)),
      })

      const {result} = await renderDocumentList(client, {fakeTimers: true})
      await settle()
      expect(result.current.error).toBeInstanceOf(Error)

      setRespond(answerSearch([book('dune')]))
      act(() => result.current.onRetry())
      await settle()

      expect(result.current.error).toBeNull()
      expect(result.current.items.map((item) => item._id)).toEqual(['dune'])
    })

    it('waits one second before the first automatic retry, and a second longer before each one after', async () => {
      const {client, searches} = createListTestClient({
        respond: failSearchesWith(clientError(403)),
      })

      await renderDocumentList(client, {fakeTimers: true})
      await settle()
      expect(searches()).toHaveLength(1)

      await act(() => vi.advanceTimersByTimeAsync(980))
      expect(searches()).toHaveLength(1)
      await act(() => vi.advanceTimersByTimeAsync(20))
      expect(searches()).toHaveLength(2)

      await act(() => vi.advanceTimersByTimeAsync(1_980))
      expect(searches()).toHaveLength(2)
      await act(() => vi.advanceTimersByTimeAsync(20))
      expect(searches()).toHaveLength(3)
    })

    it('stops retrying automatically after repeated failures, but still offers a retry', async () => {
      const {client} = createListTestClient({respond: failSearchesWith(clientError(403))})

      const {result} = await renderDocumentList(client, {fakeTimers: true})
      await act(() => vi.advanceTimersByTimeAsync(120_000))

      expect(result.current.error).toBeInstanceOf(Error)
      expect(result.current.autoRetry).toBe(false)
      expect(result.current.canRetry).toBe(true)
    })

    it('offers no retry for a search the API rejects as invalid', async () => {
      const {client} = createListTestClient({respond: failSearchesWith(clientError(400))})

      const {result} = await renderDocumentList(client, {fakeTimers: true})
      await settle()

      expect(result.current.error).toBeInstanceOf(Error)
      expect(result.current.canRetry).toBe(false)
    })

    it('waits for the browser to come back online before retrying', async () => {
      const onLine = vi.spyOn(window.navigator, 'onLine', 'get').mockReturnValue(false)
      const {client, setRespond} = createListTestClient({
        respond: failSearchesWith(clientError(403)),
      })

      const {result} = await renderDocumentList(client, {fakeTimers: true})
      await settle()
      setRespond(answerSearch([book('dune')]))
      await act(() => vi.advanceTimersByTimeAsync(30_000))

      expect(result.current.error).toBeInstanceOf(Error)
      expect(result.current.canRetry).toBe(false)

      onLine.mockReturnValue(true)
      act(() => {
        window.dispatchEvent(new Event('online'))
      })
      await settle()

      expect(result.current.error).toBeNull()
      expect(result.current.items.map((item) => item._id)).toEqual(['dune'])
    })
  })
})
