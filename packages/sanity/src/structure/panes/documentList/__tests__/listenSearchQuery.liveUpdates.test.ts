import {type SanityClient} from '@sanity/client'
import {type SanityDocumentLike} from '@sanity/types'
import {Subject} from 'rxjs'
import {defineField, defineType} from 'sanity'
import {afterEach, beforeEach, describe, expect, it, onTestFinished, vi} from 'vitest'

import {createSchema} from '../../../../core/schema/createSchema'
import {listenSearchQuery, type SearchQueryState} from '../listenSearchQuery'
import {answerSearch, book, createListTestClient, type ListenerEvent} from './listTestClient'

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

// Searches and their results are delivered on the async scheduler, one tick each
const settle = () => vi.advanceTimersByTimeAsync(10)

function mutation(visibility: 'query' | 'transaction' = 'query'): ListenerEvent {
  return {type: 'mutation', documentId: 'dune', visibility}
}

function subscribeToList(client: SanityClient) {
  const states: SearchQueryState[] = []
  const subscription = listenSearchQuery({
    client,
    filter: '_type == "book"',
    limit: 25,
    // The list caches its last result per query, so every test lists under a key of its own
    params: {testCase: expect.getState().currentTestName},
    schema,
    searchQuery: '',
    sort: {by: [{field: '_updatedAt', direction: 'desc'}]},
    staticTypeNames: ['book'],
  }).subscribe((state) => states.push(state))
  onTestFinished(() => subscription.unsubscribe())
  return states
}

function listedIds(states: SearchQueryState[]) {
  return states.at(-1)?.documents.map((document) => document._id)
}

describe('listenSearchQuery live updates', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  const changes: [string, SanityDocumentLike[], SanityDocumentLike[]][] = [
    ['enters the filter', [book('dune')], [book('dune'), book('emma')]],
    ['changes within the filter', [book('dune'), book('emma')], [book('emma'), book('dune')]],
    ['leaves the filter', [book('dune'), book('emma')], [book('emma')]],
  ]

  it.for(changes)('lists the new result when a document %s', async ([, before, after]) => {
    const {client, latestConnection, setRespond} = createListTestClient({
      respond: answerSearch(before),
    })
    const states = subscribeToList(client)
    await settle()

    setRespond(answerSearch(after))
    latestConnection()?.next(mutation())
    await settle()

    expect(listedIds(states)).toEqual(after.map((document) => document._id))
    expect(states.at(-1)?.connected).toBe(true)
  })

  it('searches at once on the first mutation, and once more for every mutation within the next second', async () => {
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
    pendingSearches[0].complete()
    await settle()
    expect(listedIds(states)).toEqual(['dune'])
    expect(searches()).toHaveLength(2)

    pendingSearches[1].next([book('dune'), book('emma')])
    pendingSearches[1].complete()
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
