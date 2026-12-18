import {type ClientPerspective, type SanityClient} from '@sanity/client'
import {type SanityDocumentLike} from '@sanity/types'
import {of, Subject} from 'rxjs'
import {defineField, defineType} from 'sanity'
import {afterEach, beforeEach, describe, expect, it, onTestFinished, vi} from 'vitest'

import {createSchema} from '../../../../core/schema/createSchema'
import {listenSearchQuery, type SearchQueryState} from '../listenSearchQuery'
import {
  answerSearch,
  book,
  createListTestClient,
  isTypeLookup,
  mutation,
  welcome,
} from './listTestClient'

const schema = createSchema({
  name: 'default',
  types: [
    defineType({
      name: 'book',
      type: 'document',
      fields: [defineField({name: 'title', type: 'string'})],
    }),
  ],
})

const settle = () => vi.advanceTimersByTimeAsync(10)

function subscribeToList(
  client: SanityClient,
  options: {
    filter?: string
    staticTypeNames?: string[] | null
    perspective?: ClientPerspective
  } = {},
) {
  const states: SearchQueryState[] = []
  const subscription = listenSearchQuery({
    client,
    filter: options.filter ?? '_type == "book"',
    limit: 25,
    // The list caches its last result per query
    params: {listKey: crypto.randomUUID()},
    schema,
    searchQuery: '',
    sort: {by: [{field: '_updatedAt', direction: 'desc'}]},
    staticTypeNames: options.staticTypeNames === undefined ? ['book'] : options.staticTypeNames,
    perspective: options.perspective,
  }).subscribe((state) => states.push(state))
  onTestFinished(() => subscription.unsubscribe())
  return states
}

function listedIds(states: SearchQueryState[]) {
  return states.at(-1)?.documents.map((document) => document._id)
}

describe('listenSearchQuery against the client', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
    vi.restoreAllMocks()
  })

  describe('requests', () => {
    it('searches only once the listener welcomes it', async () => {
      const {client, latestConnection, searches} = createListTestClient({
        welcomeOnConnect: false,
        respond: answerSearch([book('dune')]),
      })
      const states = subscribeToList(client)
      await settle()

      expect(searches()).toHaveLength(0)
      expect(states).toHaveLength(0)

      latestConnection()?.next(welcome)
      await settle()

      expect(searches()).toHaveLength(1)
      expect(states.at(-1)).toMatchObject({connected: true})
      expect(listedIds(states)).toEqual(['dune'])
    })

    it('listens and looks up types on the API version of the client it is given', async () => {
      const respondToSearch = answerSearch([book('dune')])
      const {client, listenApiVersions, typeLookups} = createListTestClient({
        apiVersion: '2021-06-07',
        respond: (request) => (isTypeLookup(request) ? of(['book']) : respondToSearch(request)),
      })
      const states = subscribeToList(client, {filter: 'defined(title)', staticTypeNames: null})
      await settle()

      expect(listedIds(states)).toEqual(['dune'])
      expect(listenApiVersions).toEqual(['2021-06-07'])
      expect(typeLookups().map((request) => request.apiVersion)).toEqual(['2021-06-07'])
    })

    it.for([[['drafts']], [['published']], [['rSpring', 'drafts']]])(
      'searches in the perspective stack %j',
      async ([perspective]) => {
        const {client, searches} = createListTestClient({respond: answerSearch([book('dune')])})
        subscribeToList(client, {perspective})
        await settle()

        expect(searches().map((request) => request.perspective)).toEqual([perspective])
      },
    )
  })

  describe('live updates', () => {
    it('searches again on a mutation and lists the new result', async () => {
      const {client, latestConnection, setRespond} = createListTestClient({
        respond: answerSearch([book('dune'), book('emma')]),
      })
      const states = subscribeToList(client)
      await settle()

      setRespond(answerSearch([book('persuasion'), book('dune')]))
      latestConnection()?.next(mutation())
      await settle()

      expect(listedIds(states)).toEqual(['persuasion', 'dune'])
      expect(states.at(-1)).toMatchObject({connected: true})
    })

    it('searches at once on a mutation, and once more after a second for the mutations that follow it', async () => {
      const {client, latestConnection, searches} = createListTestClient({
        respond: answerSearch([book('dune')]),
      })
      subscribeToList(client)
      await settle()
      expect(searches()).toHaveLength(1)

      latestConnection()?.next(mutation())
      await settle()
      expect(searches()).toHaveLength(2)

      latestConnection()?.next(mutation())
      await vi.advanceTimersByTimeAsync(300)
      latestConnection()?.next(mutation())
      await vi.advanceTimersByTimeAsync(300)
      latestConnection()?.next(mutation())
      expect(searches()).toHaveLength(2)

      await vi.advanceTimersByTimeAsync(1_000)
      expect(searches()).toHaveLength(3)

      await vi.advanceTimersByTimeAsync(5_000)
      expect(searches()).toHaveLength(3)
    })

    it('runs one search at a time, and searches once more after it for the mutations that arrived meanwhile', async () => {
      const pendingSearches: Subject<SanityDocumentLike[]>[] = []
      const {client, latestConnection, searches} = createListTestClient({
        respond: () => {
          const pending = new Subject<SanityDocumentLike[]>()
          pendingSearches.push(pending)
          return pending
        },
      })
      const states = subscribeToList(client)
      await settle()

      latestConnection()?.next(mutation())
      await vi.advanceTimersByTimeAsync(1_500)
      latestConnection()?.next(mutation())
      await vi.advanceTimersByTimeAsync(1_500)
      expect(searches()).toHaveLength(1)

      pendingSearches[0].next([book('dune')])
      await settle()
      expect(listedIds(states)).toEqual(['dune'])
      expect(searches()).toHaveLength(2)

      pendingSearches[1].next([book('dune'), book('emma')])
      await vi.advanceTimersByTimeAsync(5_000)

      expect(listedIds(states)).toEqual(['dune', 'emma'])
      expect(searches()).toHaveLength(2)
    })

    it('waits before searching on a mutation that queries cannot see yet', async () => {
      const {client, latestConnection, searches} = createListTestClient({
        respond: answerSearch([book('dune')]),
      })
      subscribeToList(client)
      await settle()

      latestConnection()?.next(mutation('transaction'))
      await vi.advanceTimersByTimeAsync(1_000)
      expect(searches()).toHaveLength(1)

      await vi.advanceTimersByTimeAsync(300)
      expect(searches()).toHaveLength(2)
    })
  })
})
