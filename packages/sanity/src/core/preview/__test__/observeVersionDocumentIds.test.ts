import {ClientError, createClient, type SanityClient, ServerError} from '@sanity/client'
import {firstValueFrom, from, of, Subject} from 'rxjs'
import {take, toArray} from 'rxjs/operators'
import {afterEach, beforeEach, describe, expect, it, vi} from 'vitest'

import {bufferByByteSize, createObserveVersionDocumentIds} from '../observeVersionDocumentIds'
import {type InvalidationChannelEvent} from '../types'

// The debounce windows used by `debounceCollect` inside `createObserveVersionDocumentIds`.
const FAST_DEBOUNCE_MS = 100
const SLOW_DEBOUNCE_MS = 1000

function parsePublishedIds(query: string): string[] {
  const matches = query.match(/sanity::versionOf\("([^"]+)"\)/g) ?? []
  return matches.map((match) => match.replace(/^sanity::versionOf\("/, '').replace(/"\)$/, ''))
}

function createMockClient(onFetch: (query: string) => string[][]) {
  const fetchCalls: string[] = []
  const client = {
    withConfig: () => client,
    observable: {
      fetch: (query: string) => {
        fetchCalls.push(query)
        return of(onFetch(query))
      },
    },
  }
  return {client: client as unknown as SanityClient, fetchCalls}
}

describe('bufferByByteSize', () => {
  it('buffers values into chunks bounded by the byte limit', async () => {
    const chunks = await firstValueFrom(
      from(['a', 'bb', 'ccc', 'dddd']).pipe(
        bufferByByteSize((value) => value.length, 5),
        toArray(),
      ),
    )

    // running totals close just before reaching the limit of 5:
    // a(1), bb(+2=3); ccc would make 6 -> close [a,bb]; ccc(3), dddd would make 7 -> close [ccc]
    expect(chunks).toEqual([['a', 'bb'], ['ccc'], ['dddd']])
  })

  it('emits an oversized value as its own chunk', async () => {
    const chunks = await firstValueFrom(
      from(['x', 'enormous']).pipe(
        bufferByByteSize((value) => value.length, 3),
        toArray(),
      ),
    )

    expect(chunks).toEqual([['x'], ['enormous']])
  })
})

describe('observeVersionDocumentIds', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('batches discovery for multiple published ids into a single query', async () => {
    const {client, fetchCalls} = createMockClient((query) =>
      parsePublishedIds(query).map((id) => [`drafts.${id}`, `versions.r1.${id}`]),
    )
    const invalidationChannel = new Subject<InvalidationChannelEvent>()
    const observe = createObserveVersionDocumentIds({client, invalidationChannel})

    const publishedIds = ['article-1', 'article-2', 'article-3']
    const results: Record<string, string[]> = {}
    const subscriptions = publishedIds.map((id) =>
      observe(id)
        .pipe(take(1))
        .subscribe((ids) => {
          results[id] = ids
        }),
    )

    invalidationChannel.next({type: 'connected'})
    await vi.advanceTimersByTimeAsync(FAST_DEBOUNCE_MS)
    subscriptions.forEach((sub) => sub.unsubscribe())

    // All three published ids resolved in a single combined query
    expect(fetchCalls).toHaveLength(1)
    expect(fetchCalls[0]).toContain('sanity::versionOf("article-1")')
    expect(fetchCalls[0]).toContain('sanity::versionOf("article-2")')
    expect(fetchCalls[0]).toContain('sanity::versionOf("article-3")')

    expect(results).toEqual({
      'article-1': ['drafts.article-1', 'versions.r1.article-1'],
      'article-2': ['drafts.article-2', 'versions.r1.article-2'],
      'article-3': ['drafts.article-3', 'versions.r1.article-3'],
    })
  })

  it('chunks large batches into multiple queries and reassembles results', async () => {
    const longPrefix = 'a'.repeat(990)
    const publishedIds = Array.from({length: 15}, (_, i) => `${longPrefix}-${i}`)

    const {client, fetchCalls} = createMockClient((query) =>
      parsePublishedIds(query).map((id) => [`drafts.${id}`]),
    )
    const invalidationChannel = new Subject<InvalidationChannelEvent>()
    const observe = createObserveVersionDocumentIds({client, invalidationChannel})

    const results: Record<string, string[]> = {}
    const subscriptions = publishedIds.map((id) =>
      observe(id)
        .pipe(take(1))
        .subscribe((ids) => {
          results[id] = ids
        }),
    )

    invalidationChannel.next({type: 'connected'})
    await vi.advanceTimersByTimeAsync(FAST_DEBOUNCE_MS)
    subscriptions.forEach((sub) => sub.unsubscribe())

    expect(fetchCalls.length).toBeGreaterThan(1)
    for (const id of publishedIds) {
      expect(results[id]).toEqual([`drafts.${id}`])
    }
  })

  it('refetches the set when a relevant mutation arrives', async () => {
    const versionsByPublishedId: Record<string, string[]> = {
      'article-1': ['drafts.article-1'],
    }
    const {client, fetchCalls} = createMockClient((query) =>
      parsePublishedIds(query).map((id) => versionsByPublishedId[id] ?? []),
    )
    const invalidationChannel = new Subject<InvalidationChannelEvent>()
    const observe = createObserveVersionDocumentIds({client, invalidationChannel})

    const emissions: string[][] = []
    const subscription = observe('article-1').subscribe((ids) => emissions.push(ids))

    invalidationChannel.next({type: 'connected'})
    await vi.advanceTimersByTimeAsync(FAST_DEBOUNCE_MS)

    // A new version appears for the same published id
    versionsByPublishedId['article-1'] = ['drafts.article-1', 'versions.rNew.article-1']
    invalidationChannel.next({
      type: 'mutation',
      documentId: 'versions.rNew.article-1',
      visibility: 'query',
    })
    await vi.advanceTimersByTimeAsync(FAST_DEBOUNCE_MS)

    subscription.unsubscribe()

    expect(emissions).toEqual([
      ['drafts.article-1'],
      ['drafts.article-1', 'versions.rNew.article-1'],
    ])
    expect(fetchCalls).toHaveLength(2)
  })

  it('ignores mutations for unrelated documents', async () => {
    const {client, fetchCalls} = createMockClient((query) =>
      parsePublishedIds(query).map((id) => [`drafts.${id}`]),
    )
    const invalidationChannel = new Subject<InvalidationChannelEvent>()
    const observe = createObserveVersionDocumentIds({client, invalidationChannel})

    const emissions: string[][] = []
    const subscription = observe('article-1').subscribe((ids) => emissions.push(ids))

    invalidationChannel.next({type: 'connected'})
    await vi.advanceTimersByTimeAsync(FAST_DEBOUNCE_MS)

    // Mutation for a version of a different published id
    invalidationChannel.next({
      type: 'mutation',
      documentId: 'versions.rNew.article-2',
      visibility: 'query',
    })

    // Advance past both the fast and slow debounce windows to prove no refetch was scheduled
    await vi.advanceTimersByTimeAsync(SLOW_DEBOUNCE_MS)

    subscription.unsubscribe()

    expect(emissions).toEqual([['drafts.article-1']])
    expect(fetchCalls).toHaveLength(1)
  })

  it('caches and shares the observable for the same published id', () => {
    const {client} = createMockClient(() => [])
    const invalidationChannel = new Subject<InvalidationChannelEvent>()
    const observe = createObserveVersionDocumentIds({client, invalidationChannel})

    expect(observe('article-1')).toBe(observe('article-1'))
    expect(observe('article-1')).not.toBe(observe('article-2'))
  })

  it('does not retry on 401 expired session errors', async () => {
    const expiredSessionError = new ClientError({
      statusCode: 401,
      headers: {},
      body: {error: 'Unauthorized', errorCode: 'SIO-401-AEX', message: 'Session expired'},
      url: 'https://test.api.sanity.io/v2021-06-07/data/query/test',
      method: 'GET',
    } as never)

    let fetchCount = 0
    const client = createClient({
      projectId: 'test',
      dataset: 'test',
      apiVersion: '2024-08-27',
      useCdn: false,
      requestHandler: async () => {
        fetchCount++
        throw expiredSessionError
      },
    })

    const invalidationChannel = new Subject<InvalidationChannelEvent>()
    const observe = createObserveVersionDocumentIds({client, invalidationChannel})

    const errors: unknown[] = []
    const sub = observe('article-1').subscribe({
      error: (err) => errors.push(err),
    })

    invalidationChannel.next({type: 'connected'})
    await vi.advanceTimersByTimeAsync(60_000)

    expect(fetchCount).toBe(1)
    expect(errors).toEqual([expiredSessionError])
    sub.unsubscribe()
  })

  it('retries transient 5xx fetch errors until the query succeeds', async () => {
    const serverError = new ServerError({
      statusCode: 503,
      headers: {},
      body: {error: 'Service Unavailable'},
      url: 'https://test.api.sanity.io/v2021-06-07/data/query/test',
      method: 'GET',
    } as never)

    let fetchCount = 0
    const client = createClient({
      projectId: 'test',
      dataset: 'test',
      apiVersion: '2024-08-27',
      useCdn: false,
      requestHandler: async () => {
        fetchCount++
        if (fetchCount === 1) {
          throw serverError
        }
        return {result: [['drafts.article-1']]}
      },
    })

    const invalidationChannel = new Subject<InvalidationChannelEvent>()
    const observe = createObserveVersionDocumentIds({client, invalidationChannel})

    const emissions: string[][] = []
    const sub = observe('article-1').subscribe((ids) => emissions.push(ids))

    invalidationChannel.next({type: 'connected'})
    await vi.advanceTimersByTimeAsync(2_000)

    expect(fetchCount).toBe(2)
    expect(emissions).toEqual([['drafts.article-1']])
    sub.unsubscribe()
  })
})
