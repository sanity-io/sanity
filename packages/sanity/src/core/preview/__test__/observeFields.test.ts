import {ClientError, createClient, ServerError} from '@sanity/client'
import {firstValueFrom, of, Subject} from 'rxjs'
import {take, tap} from 'rxjs/operators'
import {afterEach, beforeEach, describe, expect, it, vi} from 'vitest'

import {type SanityClient} from '../../form/studio/assetSourceDataset/uploader'
import {MAX_DOCUMENT_ID_CHUNK_SIZE} from '../../util/const'
import {chunkCombinedSelections, type ClientLike, createObserveFields} from '../observeFields'
import {type InvalidationChannelEvent} from '../types'
import {type CombinedSelection} from '../utils/optimizeQuery'

function sendMutations(channel: Subject<InvalidationChannelEvent>, documentIds: string | string[]) {
  const ids = Array.isArray(documentIds) ? documentIds : [documentIds]
  for (const documentId of ids) {
    channel.next({type: 'mutation', documentId, visibility: 'query'})
  }
}

describe('chunkCombinedSelections', () => {
  it('should return a single chunk when IDs fit within the size limit', () => {
    const selections: CombinedSelection[] = [
      {
        ids: ['doc-1', 'doc-2', 'doc-3'],
        fields: ['title', 'slug'],
        map: [0, 1, 2],
      },
    ]

    const result = chunkCombinedSelections(selections)

    expect(result).toHaveLength(1)
    expect(result[0]).toEqual([
      {
        ids: ['doc-1', 'doc-2', 'doc-3'],
        fields: ['title', 'slug'],
        map: [0, 1, 2],
      },
    ])
  })

  it('should split into multiple chunks when IDs exceed the size limit', () => {
    // Create IDs that will exceed MAX_DOCUMENT_ID_CHUNK_SIZE
    // Each ID contributes: id.length + 3 (for quotes and comma in GROQ: ["id",])
    // MAX_DOCUMENT_ID_CHUNK_SIZE is 11164, so we need IDs totaling more than that
    const longId = 'a'.repeat(1000) // 1000 + 3 = 1003 bytes per ID
    const ids = Array.from({length: 15}, (_, i) => `${longId}-${i}`) // ~15045 bytes total
    const map = Array.from({length: 15}, (_, i) => i)

    const selections: CombinedSelection[] = [
      {
        ids,
        fields: ['title'],
        map,
      },
    ]

    const result = chunkCombinedSelections(selections)

    // Should be split into multiple chunks
    expect(result.length).toBeGreaterThan(1)

    // Verify all IDs are present across chunks
    const allIds = result.flatMap((chunk) => chunk[0].ids)
    expect(allIds).toEqual(ids)

    // Verify map indices are preserved correctly
    const allMaps = result.flatMap((chunk) => chunk[0].map)
    expect(allMaps).toEqual(map)

    // Verify each chunk respects the size limit
    for (const chunk of result) {
      const chunkSize = chunk[0].ids.reduce((sum, id) => sum + id.length + 3, 0)
      expect(chunkSize).toBeLessThan(MAX_DOCUMENT_ID_CHUNK_SIZE)
    }
  })
})

describe('observeFields', () => {
  it('should return results directly when no chunking is needed (single chunk)', async () => {
    // Use short IDs that won't trigger chunking
    const documentIds = ['doc-1', 'doc-2', 'doc-3']

    // Track the number of fetch calls
    let fetchCallCount = 0

    const client: ClientLike = {
      observable: {
        fetch: (query: string) => {
          fetchCallCount++

          // Extract IDs from the query
          const idMatches = query.match(/_id in \[([^\]]+)\]/g)
          const results = idMatches?.map((match) => {
            const idsInQuery = match
              .replace('_id in [', '')
              .replace(']', '')
              .split(',')
              .map((id) => id.replace(/"/g, '').trim())

            return idsInQuery.map((id) => ({
              _id: id,
              _rev: `rev-${id}`,
              _type: 'testDoc',
              title: `Title for ${id}`,
            }))
          })

          return of(results || [])
        },
      },
      withConfig: () => client,
    }

    const invalidationChannel = new Subject<InvalidationChannelEvent>()
    const observeFields = createObserveFields({
      invalidationChannel,
      client: client as unknown as SanityClient,
    })

    // Subscribe to all documents simultaneously
    const results: Record<string, any> = {}
    const subscriptions = documentIds.map((id) =>
      observeFields(id, ['title'])
        .pipe(take(1))
        .subscribe((value) => {
          results[id] = value
        }),
    )

    // Trigger the fetch
    invalidationChannel.next({type: 'connected'})

    // Wait for subscriptions to complete
    await new Promise((resolve) => setTimeout(resolve, 200))

    // Clean up subscriptions
    subscriptions.forEach((sub) => sub.unsubscribe())

    // Verify only one fetch call was made (no chunking)
    expect(fetchCallCount).toBe(1)

    // Verify all documents got results
    const nonNullResults = Object.values(results).filter(Boolean)
    expect(nonNullResults).toHaveLength(documentIds.length)
  })

  it('treats a null query result as missing documents instead of throwing', async () => {
    const documentIds = ['doc-1', 'doc-2']
    const client: ClientLike = {
      observable: {
        fetch: () => of(null),
      },
      withConfig: () => client,
    }
    const invalidationChannel = new Subject<InvalidationChannelEvent>()
    const observeFields = createObserveFields({
      invalidationChannel,
      client: client as unknown as SanityClient,
    })

    const results: Record<string, unknown> = {}
    const subscriptions = documentIds.map((id) =>
      observeFields(id, ['title'])
        .pipe(take(1))
        .subscribe((value) => {
          results[id] = value
        }),
    )

    invalidationChannel.next({type: 'connected'})
    await new Promise((resolve) => setTimeout(resolve, 200))
    subscriptions.forEach((sub) => sub.unsubscribe())

    expect(results).toEqual({'doc-1': null, 'doc-2': null})
  })

  it('should merge results correctly when selections are chunked (multiple chunks)', async () => {
    // Create IDs that will trigger chunking when batched together
    // Each ID is ~1000 chars, so 15 IDs will exceed MAX_DOCUMENT_ID_CHUNK_SIZE (11164)
    const longIdPrefix = 'a'.repeat(990)
    const documentIds = Array.from({length: 15}, (_, i) => `${longIdPrefix}-doc-${i}`)

    // Track which IDs were queried in each fetch call
    const fetchedIdGroups: string[][] = []

    const client: ClientLike = {
      observable: {
        fetch: (query: string) => {
          // Extract IDs from the query using regex
          const idMatches = query.match(/_id in \[([^\]]+)\]/g)
          if (idMatches) {
            for (const match of idMatches) {
              const idsInQuery = match
                .replace('_id in [', '')
                .replace(']', '')
                .split(',')
                .map((id) => id.replace(/"/g, '').trim())
              fetchedIdGroups.push(idsInQuery)
            }
          }

          // Return mock results for each ID in the query
          // The query structure is: [subquery1, subquery2, ...][0...n]
          // Each subquery returns an array of docs
          const results = idMatches?.map((match) => {
            const idsInQuery = match
              .replace('_id in [', '')
              .replace(']', '')
              .split(',')
              .map((id) => id.replace(/"/g, '').trim())

            return idsInQuery.map((id) => ({
              _id: id,
              _rev: `rev-${id}`,
              _type: 'testDoc',
              title: `Title for ${id.slice(-6)}`, // Use last 6 chars for readability
            }))
          })

          return of(results || [])
        },
      },
      withConfig: () => client,
    }

    const invalidationChannel = new Subject<InvalidationChannelEvent>()
    const observeFields = createObserveFields({
      invalidationChannel,
      client: client as unknown as SanityClient,
    })

    // Subscribe to all documents simultaneously so they get batched together
    const results: Record<string, any> = {}
    const subscriptions = documentIds.map((id) =>
      observeFields(id, ['title'])
        .pipe(take(1))
        .subscribe((value) => {
          results[id] = value
        }),
    )

    // Trigger the fetch
    invalidationChannel.next({type: 'connected'})

    // Wait for all subscriptions to complete
    await new Promise((resolve) => setTimeout(resolve, 200))

    // Clean up subscriptions
    subscriptions.forEach((sub) => sub.unsubscribe())

    // Verify that chunking occurred (more than one fetch group)
    expect(fetchedIdGroups.length).toBeGreaterThan(1)

    // Verify all documents got results (merging worked correctly)
    const nonNullResults = Object.values(results).filter(Boolean)
    expect(nonNullResults).toHaveLength(documentIds.length)
  })

  it('should cache the last known value and emit sync', async () => {
    const client: ClientLike = {
      observable: {
        fetch: (query) => {
          expect(query).toEqual('[*[_id in ["foo"]][0...1]{_id,_rev,_type,bar}][0...1]')
          return of([
            [
              // no result
            ],
          ])
        },
      },
      withConfig: () => client,
    }

    const invalidationChannel = new Subject<InvalidationChannelEvent>()
    const observeFields = createObserveFields({
      invalidationChannel,
      client: client as unknown as SanityClient,
    })
    const first = firstValueFrom(observeFields('foo', ['bar']).pipe(take(1)))
    invalidationChannel.next({type: 'connected'})

    expect(await first).toMatchInlineSnapshot(`null`)

    // After we got first value from server and it turned out to be `null`, we should have `null` as the memoized sync value
    let syncValue
    observeFields('foo', ['bar'])
      .pipe(
        tap((value) => {
          syncValue = value
        }),
        take(1),
      )
      .subscribe()
      .unsubscribe()
    expect(syncValue).toBe(null)
  })

  describe('invalidation filter with perspective', () => {
    const SETTLE_TIME = 200

    beforeEach(() => {
      vi.useFakeTimers()
    })

    afterEach(() => {
      vi.useRealTimers()
    })

    function setupPerspectiveTest() {
      let fetchCount = 0
      const client: ClientLike = {
        observable: {
          fetch: () => {
            fetchCount++
            return of([[{_id: 'foo', _rev: `rev${fetchCount}`, _type: 'testDoc', title: 'Test'}]])
          },
        },
        withConfig: () => client,
      }
      const channel = new Subject<InvalidationChannelEvent>()
      const observe = createObserveFields({
        invalidationChannel: channel,
        client: client as unknown as SanityClient,
      })

      return {
        get fetchCount() {
          return fetchCount
        },
        channel,
        observe,
      }
    }

    async function connectAndSettle(channel: Subject<InvalidationChannelEvent>) {
      channel.next({type: 'connected'})
      await vi.advanceTimersByTimeAsync(SETTLE_TIME)
    }

    it('should re-fetch when the observed document itself is mutated (with perspective)', async () => {
      const harness = setupPerspectiveTest()
      const sub = harness.observe('foo', ['title'], undefined, ['drafts']).subscribe(() => {})

      await connectAndSettle(harness.channel)
      const afterConnect = harness.fetchCount

      sendMutations(harness.channel, 'foo')
      await vi.advanceTimersByTimeAsync(SETTLE_TIME)

      expect(harness.fetchCount).toBeGreaterThan(afterConnect)
      sub.unsubscribe()
    })

    it('should re-fetch when the draft version of observed document is mutated', async () => {
      const harness = setupPerspectiveTest()
      const sub = harness.observe('foo', ['title'], undefined, ['drafts']).subscribe(() => {})

      await connectAndSettle(harness.channel)
      const afterConnect = harness.fetchCount

      sendMutations(harness.channel, 'drafts.foo')
      await vi.advanceTimersByTimeAsync(SETTLE_TIME)

      expect(harness.fetchCount).toBeGreaterThan(afterConnect)
      sub.unsubscribe()
    })

    it('should re-fetch when a versioned document matching the observed doc is mutated', async () => {
      const harness = setupPerspectiveTest()
      const sub = harness
        .observe('foo', ['title'], undefined, ['drafts', 'summer'])
        .subscribe(() => {})

      await connectAndSettle(harness.channel)
      const afterConnect = harness.fetchCount

      sendMutations(harness.channel, 'versions.summer.foo')
      await vi.advanceTimersByTimeAsync(SETTLE_TIME)

      expect(harness.fetchCount).toBeGreaterThan(afterConnect)
      sub.unsubscribe()
    })

    it('should NOT re-fetch when an unrelated document is mutated (with perspective)', async () => {
      const harness = setupPerspectiveTest()
      const sub = harness.observe('foo', ['title'], undefined, ['drafts']).subscribe(() => {})

      await connectAndSettle(harness.channel)
      const afterConnect = harness.fetchCount

      sendMutations(harness.channel, ['trigger-doc', 'drafts.other-doc', 'versions.summer.bar'])
      await vi.advanceTimersByTimeAsync(SETTLE_TIME)

      expect(harness.fetchCount).toBe(afterConnect)
      sub.unsubscribe()
    })

    it('should NOT re-fetch for a version outside the active perspective stack', async () => {
      const harness = setupPerspectiveTest()
      const sub = harness
        .observe('foo', ['title'], undefined, ['drafts', 'summer'])
        .subscribe(() => {})

      await connectAndSettle(harness.channel)
      const afterConnect = harness.fetchCount

      sendMutations(harness.channel, 'versions.winter.foo')
      await vi.advanceTimersByTimeAsync(SETTLE_TIME)

      expect(harness.fetchCount).toBe(afterConnect)
      sub.unsubscribe()
    })

    it('should NOT re-fetch when the same base document is mutated in an out-of-stack version while observing drafts', async () => {
      const harness = setupPerspectiveTest()
      const sub = harness.observe('foo', ['title'], undefined, ['drafts']).subscribe(() => {})

      await connectAndSettle(harness.channel)
      const afterConnect = harness.fetchCount

      sendMutations(harness.channel, 'versions.summer.foo')
      await vi.advanceTimersByTimeAsync(SETTLE_TIME)

      expect(harness.fetchCount).toBe(afterConnect)
      sub.unsubscribe()
    })

    it('should NOT re-fetch when the same base document is mutated in drafts while observing a version perspective', async () => {
      const harness = setupPerspectiveTest()
      const sub = harness.observe('foo', ['title'], undefined, ['summer']).subscribe(() => {})

      await connectAndSettle(harness.channel)
      const afterConnect = harness.fetchCount

      sendMutations(harness.channel, 'drafts.foo')
      await vi.advanceTimersByTimeAsync(SETTLE_TIME)

      expect(harness.fetchCount).toBe(afterConnect)
      sub.unsubscribe()
    })

    it('should always re-fetch on connected event regardless of perspective', async () => {
      const harness = setupPerspectiveTest()
      const sub = harness.observe('foo', ['title'], undefined, ['drafts']).subscribe(() => {})

      await connectAndSettle(harness.channel)

      expect(harness.fetchCount).toBeGreaterThan(0)
      sub.unsubscribe()
    })
  })

  describe('variant', () => {
    const SETTLE_TIME = 200

    beforeEach(() => {
      vi.useFakeTimers()
    })

    afterEach(() => {
      vi.useRealTimers()
    })

    function setupVariantTest() {
      const fetches: {query: string; options: Record<string, unknown>}[] = []
      const apiVersions: (string | undefined)[] = []

      const client = {
        observable: {
          fetch: (query: string, _params: unknown, options: Record<string, unknown>) => {
            fetches.push({query, options})
            return of([
              [{_id: 'foo', _rev: `rev${fetches.length}`, _type: 'testDoc', title: 'Test'}],
            ])
          },
        },
        withConfig: (config: {apiVersion?: string}) => {
          apiVersions.push(config.apiVersion)
          return client
        },
      }

      const channel = new Subject<InvalidationChannelEvent>()
      const observe = createObserveFields({
        invalidationChannel: channel,
        client: client as unknown as SanityClient,
      })

      return {fetches, apiVersions, channel, observe}
    }

    it('passes the variant to the query and uses the variants api version', async () => {
      const harness = setupVariantTest()
      const sub = harness.observe('foo', ['title'], undefined, ['drafts'], 'alpha').subscribe()

      harness.channel.next({type: 'connected'})
      await vi.advanceTimersByTimeAsync(SETTLE_TIME)

      expect(harness.fetches[0].options).toMatchObject({
        perspective: ['drafts'],
        variant: 'alpha',
      })
      expect(harness.apiVersions).toContain('v2025-08-18')
      sub.unsubscribe()
    })

    it('does not share cached field observers between variants', async () => {
      const harness = setupVariantTest()
      const subs = [
        harness.observe('foo', ['title'], undefined, ['drafts']).subscribe(),
        harness.observe('foo', ['title'], undefined, ['drafts'], 'alpha').subscribe(),
        harness.observe('foo', ['title'], undefined, ['drafts'], 'beta').subscribe(),
      ]

      harness.channel.next({type: 'connected'})
      await vi.advanceTimersByTimeAsync(SETTLE_TIME)

      expect(harness.fetches.map((fetch) => fetch.options.variant)).toEqual([
        undefined,
        'alpha',
        'beta',
      ])
      subs.forEach((sub) => sub.unsubscribe())
    })

    it('re-fetches for versions outside the perspective stack, since variant scope ids are opaque', async () => {
      const harness = setupVariantTest()
      const sub = harness.observe('foo', ['title'], undefined, ['drafts'], 'alpha').subscribe()

      harness.channel.next({type: 'connected'})
      await vi.advanceTimersByTimeAsync(SETTLE_TIME)
      const afterConnect = harness.fetches.length

      sendMutations(harness.channel, 'versions.p8Ab12cd34.foo')
      await vi.advanceTimersByTimeAsync(SETTLE_TIME)

      expect(harness.fetches.length).toBeGreaterThan(afterConnect)
      sub.unsubscribe()
    })

    it('does not re-fetch for unrelated documents when a variant is selected', async () => {
      const harness = setupVariantTest()
      const sub = harness.observe('foo', ['title'], undefined, ['drafts'], 'alpha').subscribe()

      harness.channel.next({type: 'connected'})
      await vi.advanceTimersByTimeAsync(SETTLE_TIME)
      const afterConnect = harness.fetches.length

      sendMutations(harness.channel, ['bar', 'drafts.bar', 'versions.p8Ab12cd34.bar'])
      await vi.advanceTimersByTimeAsync(SETTLE_TIME)

      expect(harness.fetches.length).toBe(afterConnect)
      sub.unsubscribe()
    })
  })

  describe('retry behavior on fetch errors', () => {
    beforeEach(() => {
      vi.useFakeTimers()
    })

    afterEach(() => {
      vi.useRealTimers()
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
      const observeFields = createObserveFields({
        invalidationChannel,
        client,
      })

      const errors: unknown[] = []
      const sub = observeFields('foo', ['title']).subscribe({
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
          return {result: [[{_id: 'foo', _rev: 'rev1', _type: 'testDoc', title: 'Recovered'}]]}
        },
      })

      const invalidationChannel = new Subject<InvalidationChannelEvent>()
      const observeFields = createObserveFields({
        invalidationChannel,
        client,
      })

      const values: unknown[] = []
      const sub = observeFields('foo', ['title']).subscribe((value) => values.push(value))

      invalidationChannel.next({type: 'connected'})
      await vi.advanceTimersByTimeAsync(2_000)

      expect(fetchCount).toBe(2)
      expect(values).toEqual([{_id: 'foo', _rev: 'rev1', _type: 'testDoc', title: 'Recovered'}])
      sub.unsubscribe()
    })
  })
})
