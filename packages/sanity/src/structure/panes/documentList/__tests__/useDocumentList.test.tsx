import {act, waitFor} from '@testing-library/react'
import {of, Subject, throwError} from 'rxjs'
import {afterEach, describe, expect, it, vi} from 'vitest'

import {
  answerSearch,
  book,
  books,
  createListTestClient,
  isTypeLookup,
  type ListRequest,
} from './listTestClient'
import {clientError, renderDocumentList} from './renderDocumentList'

// Searches and their results are delivered on the async scheduler, one tick each
const settle = () => act(() => vi.advanceTimersByTimeAsync(10))

function failSearchesWith(error: Error) {
  return () => throwError(() => error)
}

afterEach(() => {
  vi.useRealTimers()
  vi.restoreAllMocks()
})

describe('useDocumentList', () => {
  describe('rows', () => {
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

      const {result} = await renderDocumentList(client)

      await waitFor(() => expect(result.current.isLoading).toBe(false))
      expect(result.current.items.map((item) => item._id)).toEqual([
        'versions.rel.only-in-release',
        'drafts.with-draft',
        'with-published',
      ])
    })
  })

  describe('paging', () => {
    it('shows the first 100 documents, then the full list once the end is reached', async () => {
      const fullList = new Subject<unknown>()
      const firstPage = answerSearch(books(150))
      const {client, searches} = createListTestClient({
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

      act(() => result.current.onLoadFullList())
      await settle()
      expect(searches()).toHaveLength(2)
    })

    it('loads nothing more at the end of a list that fits on the first page', async () => {
      const {client, searches} = createListTestClient({respond: answerSearch(books(40))})

      const {result} = await renderDocumentList(client, {fakeTimers: true})
      await settle()
      expect(result.current.items).toHaveLength(40)

      act(() => result.current.onLoadFullList())
      await settle()

      expect(result.current.isLoadingFullList).toBe(false)
      expect(searches()).toHaveLength(1)
    })
  })

  describe('query', () => {
    it('listens, looks up types and searches on the API version of the client it is given', async () => {
      const respondToSearch = answerSearch([book('dune')])
      const {client, requests, listenApiVersions} = createListTestClient({
        apiVersion: '2021-06-07',
        respond: (request) => (isTypeLookup(request) ? of(['book']) : respondToSearch(request)),
      })

      const {result} = await renderDocumentList(client, {filter: 'defined(title)'})
      await waitFor(() => expect(result.current.items).toHaveLength(1))

      expect(listenApiVersions).toEqual(['2021-06-07'])
      expect(requests.some(isTypeLookup)).toBe(true)
      expect(requests.map((request: ListRequest) => request.apiVersion)).toEqual(
        requests.map(() => '2021-06-07'),
      )
    })

    it.for([[['drafts']], [['published']], [['rSpring', 'drafts']]] as const)(
      'searches in the perspective stack %j',
      async ([perspective]) => {
        const {client, searches} = createListTestClient({respond: answerSearch([book('dune')])})

        const {result} = await renderDocumentList(client, {perspective: [...perspective]})
        await waitFor(() => expect(result.current.items).toHaveLength(1))

        expect(searches().map((request) => request.options.perspective)).toEqual([perspective])
      },
    )
  })

  describe('connection', () => {
    it('is loading with no rows until the listener connects and the first result arrives', async () => {
      const {client, latestConnection} = createListTestClient({
        welcomeOnConnect: false,
        respond: answerSearch([book('dune')]),
      })

      const {result} = await renderDocumentList(client)

      expect(result.current.isLoading).toBe(true)
      expect(result.current.items).toEqual([])

      act(() => latestConnection()?.next({type: 'welcome'}))

      await waitFor(() => expect(result.current.isLoading).toBe(false))
      expect(result.current.connected).toBe(true)
      expect(result.current.items.map((item) => item._id)).toEqual(['dune'])
    })

    it('lists the documents but reports no connection when the listener is unavailable', async () => {
      const {client, latestConnection} = createListTestClient({
        welcomeOnConnect: false,
        respond: answerSearch([book('dune')]),
      })

      const {result} = await renderDocumentList(client)
      act(() => latestConnection()?.next({type: 'reconnect'}))

      await waitFor(() => expect(result.current.isLoading).toBe(false))
      expect(result.current.connected).toBe(false)
      expect(result.current.items.map((item) => item._id)).toEqual(['dune'])
    })

    it('keeps its rows and reports no connection while a live listener reconnects', async () => {
      const {client, latestConnection} = createListTestClient({
        respond: answerSearch([book('dune')]),
      })

      const {result} = await renderDocumentList(client)
      await waitFor(() => expect(result.current.connected).toBe(true))

      act(() => latestConnection()?.next({type: 'reconnect'}))

      await waitFor(() => expect(result.current.connected).toBe(false))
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
      await act(() => vi.advanceTimersByTimeAsync(1_000))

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

    it('stops retrying automatically after ten failures in a row', async () => {
      const {client, searches} = createListTestClient({
        respond: failSearchesWith(clientError(403)),
      })

      const {result} = await renderDocumentList(client, {fakeTimers: true})
      await act(() => vi.advanceTimersByTimeAsync(60_000))

      expect(result.current.autoRetry).toBe(false)
      expect(result.current.canRetry).toBe(true)
      expect(searches()).toHaveLength(10)

      await act(() => vi.advanceTimersByTimeAsync(60_000))
      expect(searches()).toHaveLength(10)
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
      const {client, searches, setRespond} = createListTestClient({
        respond: failSearchesWith(clientError(403)),
      })

      const {result} = await renderDocumentList(client, {fakeTimers: true})
      await act(() => vi.advanceTimersByTimeAsync(10_000))

      expect(result.current.error).toBeInstanceOf(Error)
      expect(result.current.canRetry).toBe(false)
      expect(searches()).toHaveLength(1)

      onLine.mockReturnValue(true)
      setRespond(answerSearch([book('dune')]))
      act(() => {
        window.dispatchEvent(new Event('online'))
      })
      await settle()

      expect(result.current.error).toBeNull()
      expect(result.current.items.map((item) => item._id)).toEqual(['dune'])
    })
  })
})
