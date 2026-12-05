import {createClient, type LiveEvent, type RawQueryResponse} from '@sanity/client'
import {concat, NEVER, of, Subject} from 'rxjs'
import {afterEach, describe, expect, it, vi} from 'vitest'
import {createActor, fromObservable, fromPromise, waitFor} from 'xstate'

import {QUERY_URL_SIZE_LIMIT} from '../../util/queryRequestMethod'
import {type QueryNetwork} from '../util/queryNetwork'
import {
  MAX_COMPARED_RESULT_BYTES,
  MAX_HISTORY_ENTRIES,
  MAX_KEPT_RESULTS,
  MAX_LIVE_RECONNECTS,
  queryRunnerMachine,
  selectLiveConnected,
} from './queryRunnerMachine'
import {type QueryRequest} from './types'

function createTestClient() {
  return createClient({
    projectId: 'test',
    dataset: 'test',
    apiVersion: '2025-02-19',
    useCdn: false,
  })
}

const testClient = createTestClient()

interface Deferred {
  request: QueryRequest
  lastLiveEventId: string | undefined
  signal: AbortSignal
  resolve: (response: Partial<RawQueryResponse<unknown>>, network?: QueryNetwork) => void
  reject: (error: unknown) => void
}

function createHarness() {
  const fetches: Deferred[] = []
  const liveEvents = new Subject<LiveEvent>()
  let liveSubscriptions = 0

  const machine = queryRunnerMachine.provide({
    actors: {
      runQuery: fromPromise(
        ({
          input,
          signal,
        }: {
          input: {request: QueryRequest; lastLiveEventId: string | undefined}
          signal: AbortSignal
        }) => {
          return new Promise<{
            response: RawQueryResponse<unknown>
            network: QueryNetwork | undefined
          }>((resolve, reject) => {
            fetches.push({
              request: input.request,
              lastLiveEventId: input.lastLiveEventId,
              signal,
              resolve: (response, network) =>
                resolve({
                  response: {query: input.request.query, ms: 1, result: null, ...response},
                  network,
                }),
              reject,
            })
          })
        },
      ),
      liveEvents: fromObservable(() => {
        liveSubscriptions++
        return liveEvents
      }),
    },
  })

  const actor = createActor(machine, {input: {tabId: 'tab-1'}})
  actor.start()

  const request = (overrides: Partial<QueryRequest> = {}): QueryRequest => ({
    client: testClient,
    query: '*[_type == "author"]',
    params: {},
    resultSourceMap: undefined,
    useCdn: false,
    url: 'https://example.api.sanity.io/v2025-02-19/data/query/test?query=*',
    ...overrides,
  })

  return {
    actor,
    fetches,
    liveEvents,
    request,
    liveSubscriptionCount: () => liveSubscriptions,
    snapshot: () => actor.getSnapshot(),
  }
}

describe('queryRunnerMachine', () => {
  it('runs a fetch and records the response, its metadata and a history entry', async () => {
    const harness = createHarness()
    const request = harness.request({params: {type: 'author'}})

    harness.actor.send({type: 'fetch', request, reason: {type: 'manual'}})
    expect(harness.snapshot().matches({request: 'fetching'})).toBe(true)
    expect(harness.snapshot().context.url).toBe(request.url)
    expect(harness.fetches).toHaveLength(1)

    const network: QueryNetwork = {
      method: 'GET',
      viaCdn: true,
      cacheHit: false,
      shard: 'gcp-eu-w1-01-prod-1028',
      traceId: 'abc',
      cacheControl: 'private, max-age=60',
    }
    harness.fetches[0].resolve(
      {
        result: [{_id: 'a'}],
        ms: 12,
        syncTags: ['s1:abc'],
        resultSourceMap: {documents: [], paths: [], mappings: {}},
      },
      network,
    )
    await waitFor(harness.actor, (snapshot) => snapshot.matches({request: 'settled'}))

    const {context} = harness.snapshot()
    expect(context.result).toEqual([{_id: 'a'}])
    expect(context.meta).toMatchObject({
      url: request.url,
      ms: 12,
      syncTags: ['s1:abc'],
      payloadBytes: JSON.stringify([{_id: 'a'}]).length,
      network,
      method: 'GET',
    })
    expect(context.meta?.resultSourceMap).toEqual({documents: [], paths: [], mappings: {}})
    expect(context.history).toHaveLength(1)
    expect(context.history[0]).toMatchObject({
      reason: {type: 'manual'},
      url: request.url,
      query: request.query,
      params: {type: 'author'},
      status: 'ok',
      ms: 12,
      network,
    })
  })

  describe('against a 200 response from the network', () => {
    afterEach(() => {
      vi.unstubAllGlobals()
    })

    function fetchThroughNetwork(response: Response) {
      vi.stubGlobal(
        'fetch',
        vi.fn(async () => response),
      )
      const actor = createActor(queryRunnerMachine, {input: {tabId: 'tab-1'}})
      actor.start()
      actor.send({
        type: 'fetch',
        request: {
          client: testClient,
          query: '*[0]',
          params: {},
          resultSourceMap: undefined,
          useCdn: false,
          url: 'https://example.api.sanity.io/v2025-02-19/data/query/test?query=*[0]',
        },
        reason: {type: 'manual'},
      })
      return actor
    }

    it('fails, and records an error, when the body is not JSON', async () => {
      const actor = fetchThroughNetwork(
        new Response('<html><body>502 Bad Gateway</body></html>', {
          status: 200,
          headers: {'content-type': 'text/html'},
        }),
      )
      const snapshot = await waitFor(actor, (s) => s.matches({request: 'failed'}))

      expect(snapshot.context.error?.message).toContain('The response was not valid JSON')
      expect(snapshot.context.result).toBeUndefined()
      expect(snapshot.context.history).toHaveLength(1)
      expect(snapshot.context.history[0]).toMatchObject({
        status: 'error',
        errorMessage: expect.stringContaining('The response was not valid JSON'),
      })
    })

    it('settles a query that returned null as a success', async () => {
      const actor = fetchThroughNetwork(
        new Response(JSON.stringify({query: '*[0]', result: null, ms: 1}), {
          status: 200,
          headers: {'content-type': 'application/json'},
        }),
      )
      const snapshot = await waitFor(actor, (s) => s.matches({request: 'settled'}))

      expect(snapshot.context.error).toBeUndefined()
      expect(snapshot.context.result).toBeNull()
      expect(snapshot.context.history[0]).toMatchObject({status: 'ok'})
    })
  })

  it('falls back to the client’s rule for the method when the transport reported nothing', async () => {
    const harness = createHarness()
    const over = `*[_type == "author"] // ${'x'.repeat(QUERY_URL_SIZE_LIMIT)}`

    harness.actor.send({type: 'fetch', request: harness.request(), reason: {type: 'manual'}})
    harness.fetches[0].resolve({result: 1})
    await waitFor(harness.actor, (snapshot) => snapshot.matches({request: 'settled'}))
    expect(harness.snapshot().context.meta?.method).toBe('GET')

    harness.actor.send({
      type: 'fetch',
      request: harness.request({query: over}),
      reason: {type: 'manual'},
    })
    harness.fetches[1].resolve({result: 1})
    await waitFor(harness.actor, (snapshot) => snapshot.matches({request: 'settled'}))
    expect(harness.snapshot().context.meta?.method).toBe('POST')
  })

  it('records failures and clears the previous result', async () => {
    const harness = createHarness()

    harness.actor.send({type: 'fetch', request: harness.request(), reason: {type: 'manual'}})
    harness.fetches[0].resolve({result: 1})
    await waitFor(harness.actor, (snapshot) => snapshot.matches({request: 'settled'}))

    harness.actor.send({
      type: 'fetch',
      request: harness.request({query: '*[', params: {limit: 1}}),
      reason: {type: 'shortcut'},
    })
    harness.fetches[1].reject(new Error('Syntax error'))
    await waitFor(harness.actor, (snapshot) => snapshot.matches({request: 'failed'}))

    const {context} = harness.snapshot()
    expect(context.result).toBeUndefined()
    expect(context.meta).toBeUndefined()
    expect(context.error?.message).toBe('Syntax error')
    expect(context.history.map((entry) => entry.status)).toEqual(['error', 'ok'])
    expect(context.history[0]).toMatchObject({
      reason: {type: 'shortcut'},
      query: '*[',
      params: {limit: 1},
      errorMessage: 'Syntax error',
    })
  })

  it('aborts an in-flight fetch when a new one starts', async () => {
    const harness = createHarness()

    harness.actor.send({type: 'fetch', request: harness.request(), reason: {type: 'manual'}})
    harness.actor.send({type: 'fetch', request: harness.request(), reason: {type: 'options'}})

    expect(harness.fetches).toHaveLength(2)
    expect(harness.fetches[0].signal.aborted).toBe(true)
    expect(harness.fetches[1].signal.aborted).toBe(false)

    // The stale response must not land
    harness.fetches[0].resolve({result: 'stale'})
    harness.fetches[1].resolve({result: 'fresh'})
    await waitFor(harness.actor, (snapshot) => snapshot.matches({request: 'settled'}))
    expect(harness.snapshot().context.result).toBe('fresh')
    expect(harness.snapshot().context.history).toHaveLength(1)
  })

  it('keeps the previous response when a fetch is cancelled', async () => {
    const harness = createHarness()

    harness.actor.send({type: 'fetch', request: harness.request(), reason: {type: 'manual'}})
    harness.actor.send({type: 'cancel'})
    expect(harness.snapshot().matches({request: 'idle'})).toBe(true)
    expect(harness.fetches[0].signal.aborted).toBe(true)
    // Nothing is shown, so there is nothing for live events to replay either
    expect(harness.snapshot().context.request).toBeUndefined()
    expect(harness.snapshot().context.url).toBeUndefined()

    harness.actor.send({type: 'fetch', request: harness.request(), reason: {type: 'manual'}})
    harness.fetches[1].resolve({result: 'kept'})
    await waitFor(harness.actor, (snapshot) => snapshot.matches({request: 'settled'}))

    harness.actor.send({type: 'fetch', request: harness.request(), reason: {type: 'manual'}})
    harness.actor.send({type: 'cancel'})
    expect(harness.snapshot().matches({request: 'settled'})).toBe(true)
    expect(harness.snapshot().context.result).toBe('kept')
  })

  it('drops the response of a cancelled fetch that still arrives', async () => {
    const harness = createHarness()

    harness.actor.send({type: 'fetch', request: harness.request(), reason: {type: 'manual'}})
    harness.actor.send({type: 'cancel'})
    harness.fetches[0].resolve({result: 'stale'})
    await Promise.resolve()

    const {context} = harness.snapshot()
    expect(harness.snapshot().matches({request: 'idle'})).toBe(true)
    expect(context.result).toBeUndefined()
    expect(context.history).toHaveLength(0)
  })

  it('restores the settled request when a later fetch is cancelled', async () => {
    const harness = createHarness()
    const first = harness.request({query: '*[_type == "a"]', url: 'https://x/a'})
    const second = harness.request({query: '*[_type == "b"]', url: 'https://x/b'})

    harness.actor.send({type: 'fetch', request: first, reason: {type: 'manual'}})
    harness.fetches[0].resolve({result: 'a', syncTags: ['s1:a']})
    await waitFor(harness.actor, (snapshot) => snapshot.matches({request: 'settled'}))

    harness.actor.send({type: 'fetch', request: second, reason: {type: 'manual'}})
    expect(harness.snapshot().context.url).toBe('https://x/b')
    harness.actor.send({type: 'cancel'})

    const {context} = harness.snapshot()
    expect(harness.snapshot().matches({request: 'settled'})).toBe(true)
    expect(context.request).toBe(first)
    expect(context.settledRequest).toBe(first)
    expect(context.url).toBe('https://x/a')

    // A live restart replays the request whose result is shown, not the cancelled one
    harness.actor.send({type: 'live.enable', client: testClient})
    harness.liveEvents.next({type: 'restart', id: 'r'})
    expect(harness.fetches[2].request).toBe(first)
  })

  it('clears the response on demand, including the request live events would replay', async () => {
    const harness = createHarness()
    harness.actor.send({type: 'fetch', request: harness.request(), reason: {type: 'manual'}})
    harness.fetches[0].resolve({result: 'x', syncTags: ['s1:a']})
    await waitFor(harness.actor, (snapshot) => snapshot.matches({request: 'settled'}))

    harness.actor.send({type: 'clear'})
    const {context} = harness.snapshot()
    expect(harness.snapshot().matches({request: 'idle'})).toBe(true)
    expect(context.result).toBeUndefined()
    expect(context.meta).toBeUndefined()
    expect(context.request).toBeUndefined()
    expect(context.syncTags).toBeUndefined()
    expect(context.history).toHaveLength(1)

    harness.actor.send({type: 'live.enable', client: testClient})
    harness.liveEvents.next({type: 'restart', id: 'r'})
    harness.liveEvents.next({type: 'message', id: '1', tags: ['s1:a']})
    expect(harness.fetches).toHaveLength(1)
  })

  it('keeps matching live events on the last successful sync tags after a failed fetch', async () => {
    const harness = createHarness()
    harness.actor.send({type: 'fetch', request: harness.request(), reason: {type: 'manual'}})
    harness.fetches[0].resolve({result: 1, syncTags: ['s1:a']})
    await waitFor(harness.actor, (snapshot) => snapshot.matches({request: 'settled'}))

    harness.actor.send({type: 'fetch', request: harness.request(), reason: {type: 'manual'}})
    harness.fetches[1].reject(new Error('Syntax error'))
    await waitFor(harness.actor, (snapshot) => snapshot.matches({request: 'failed'}))
    expect(harness.snapshot().context.meta).toBeUndefined()

    harness.actor.send({type: 'live.enable', client: testClient})
    harness.liveEvents.next({type: 'message', id: '1', tags: ['s1:other']})
    expect(harness.fetches).toHaveLength(2)
    harness.liveEvents.next({type: 'message', id: '2', tags: ['s1:a']})
    expect(harness.fetches).toHaveLength(3)
    expect(harness.snapshot().context.reason).toEqual({
      type: 'live',
      matchedTags: ['s1:a'],
      eventId: '2',
    })
  })

  it('drops the sync tags when a different request fails, so its retries are not driven by another query', async () => {
    const harness = createHarness()
    const first = harness.request({query: '*[_type == "a"]', url: 'https://x/a'})
    const second = harness.request({query: '*[_type == "b"]', url: 'https://x/b'})
    harness.actor.send({type: 'fetch', request: first, reason: {type: 'manual'}})
    harness.fetches[0].resolve({result: 1, syncTags: ['s1:a']})
    await waitFor(harness.actor, (snapshot) => snapshot.matches({request: 'settled'}))

    harness.actor.send({type: 'fetch', request: second, reason: {type: 'manual'}})
    harness.fetches[1].reject(new Error('Syntax error'))
    await waitFor(harness.actor, (snapshot) => snapshot.matches({request: 'failed'}))
    expect(harness.snapshot().context.syncTags).toBeUndefined()

    // A change to the first query's documents says nothing about the second query
    harness.actor.send({type: 'live.enable', client: testClient})
    harness.liveEvents.next({type: 'message', id: '1', tags: ['s1:a']})
    expect(harness.fetches).toHaveLength(2)
    // A restart still replays the failed request, as it does for any request
    harness.liveEvents.next({type: 'restart', id: 'r'})
    expect(harness.fetches).toHaveLength(3)
    expect(harness.fetches[2].request).toBe(second)
  })

  it('caps the history', async () => {
    const harness = createHarness()
    for (let i = 0; i < MAX_HISTORY_ENTRIES + 3; i++) {
      harness.actor.send({type: 'fetch', request: harness.request(), reason: {type: 'manual'}})
      harness.fetches[i].resolve({result: i})
      // oxlint-disable-next-line no-await-in-loop -- each fetch must settle before the next one starts
      await waitFor(harness.actor, (snapshot) => snapshot.context.result === i)
    }
    expect(harness.snapshot().context.history).toHaveLength(MAX_HISTORY_ENTRIES)
  })

  async function settle(
    harness: ReturnType<typeof createHarness>,
    outcome: {result: unknown} | {error: Error},
    request = harness.request(),
  ) {
    const entries = harness.snapshot().context.history.length
    harness.actor.send({type: 'fetch', request, reason: {type: 'manual'}})
    const fetch = harness.fetches[harness.fetches.length - 1]
    if ('error' in outcome) {
      fetch.reject(outcome.error)
    } else {
      fetch.resolve({result: outcome.result})
    }
    await waitFor(harness.actor, (snapshot) => snapshot.context.history.length > entries)
  }

  it('compares each result with the previous successful one', async () => {
    const harness = createHarness()
    const other = harness.request({url: 'https://example.api.sanity.io/v1/data/query/test?query=x'})

    await settle(harness, {result: [{_id: 'a', title: 'One'}]})
    await settle(harness, {result: [{title: 'One', _id: 'a'}]})
    await settle(harness, {result: [{_id: 'a', title: 'Two'}]})
    await settle(harness, {error: new Error('Boom')})
    // Compared across the failure, with the last result there was
    await settle(harness, {result: [{_id: 'a', title: 'Two'}]}, other)

    const {history} = harness.snapshot().context
    expect(history.map((entry) => entry.resultChange)).toEqual([
      'unchanged',
      undefined,
      'changed',
      'unchanged',
      undefined,
    ])
    expect(history.map((entry) => entry.url)).toEqual([
      other.url,
      ...Array(4).fill(harness.request().url),
    ])
    expect(history[1].result).toBeUndefined()
    expect(history[2].result).toEqual({
      value: [{_id: 'a', title: 'Two'}],
      bytes: JSON.stringify([{_id: 'a', title: 'Two'}]).length,
    })
  })

  it('keeps the results of the most recent fetches only', async () => {
    const harness = createHarness()
    for (let i = 0; i < MAX_KEPT_RESULTS + 3; i++) {
      // oxlint-disable-next-line no-await-in-loop -- each fetch must settle before the next one starts
      await settle(harness, {result: i})
    }
    const {history} = harness.snapshot().context
    // The latest result is the one on screen, and the ones before it are kept for comparison
    expect(history.map((entry) => entry.result?.value)).toEqual([
      ...Array.from({length: MAX_KEPT_RESULTS + 1}, (_, index) => MAX_KEPT_RESULTS + 2 - index),
      undefined,
      undefined,
    ])
  })

  it('neither compares nor keeps results that are too large', async () => {
    const harness = createHarness()
    const large = 'x'.repeat(MAX_COMPARED_RESULT_BYTES)

    await settle(harness, {result: 'a'})
    await settle(harness, {result: large})
    expect(harness.snapshot().context.history[0]).toMatchObject({
      resultChange: 'too-large',
      result: {value: large},
    })

    await settle(harness, {result: 'b'})
    const {history} = harness.snapshot().context
    expect(history[0].resultChange).toBe('too-large')
    expect(history[1].result).toBeUndefined()
    expect(history[2].result?.value).toBe('a')

    await settle(harness, {result: 'b'})
    expect(harness.snapshot().context.history[0].resultChange).toBe('unchanged')
  })

  it('refetches when a live event carries one of the response sync tags', async () => {
    const harness = createHarness()
    harness.actor.send({type: 'fetch', request: harness.request(), reason: {type: 'manual'}})
    harness.fetches[0].resolve({result: 1, syncTags: ['s1:a', 's1:b']})
    await waitFor(harness.actor, (snapshot) => snapshot.matches({request: 'settled'}))

    harness.actor.send({type: 'live.enable', client: testClient})
    expect(harness.snapshot().matches({live: 'on'})).toBe(true)
    expect(harness.liveSubscriptionCount()).toBe(1)

    harness.liveEvents.next({type: 'welcome'})
    harness.liveEvents.next({type: 'message', id: '1', tags: ['s1:other']})
    expect(harness.fetches).toHaveLength(1)

    harness.liveEvents.next({type: 'message', id: '2', tags: ['s1:zzz', 's1:b']})
    expect(harness.fetches).toHaveLength(2)
    expect(harness.snapshot().context.reason).toEqual({
      type: 'live',
      matchedTags: ['s1:b'],
      eventId: '2',
    })
    // Only a request to the API CDN needs the event to bypass its cache
    expect(harness.fetches[1].lastLiveEventId).toBeUndefined()

    harness.fetches[1].resolve({result: 2, syncTags: ['s1:c']})
    await waitFor(harness.actor, (snapshot) => snapshot.context.result === 2)
    expect(harness.snapshot().context.history[0].reason).toEqual({
      type: 'live',
      matchedTags: ['s1:b'],
      eventId: '2',
    })

    // Tags from the newest response are the ones that count now
    harness.liveEvents.next({type: 'message', id: '3', tags: ['s1:b']})
    expect(harness.fetches).toHaveLength(2)
    harness.liveEvents.next({type: 'message', id: '4', tags: ['s1:c']})
    expect(harness.fetches).toHaveLength(3)
  })

  it('leaves a different request in flight alone when the shown response’s tags match', async () => {
    const harness = createHarness()
    harness.actor.send({type: 'fetch', request: harness.request(), reason: {type: 'manual'}})
    harness.fetches[0].resolve({result: 1, syncTags: ['s1:a']})
    await waitFor(harness.actor, (snapshot) => snapshot.matches({request: 'settled'}))
    harness.actor.send({type: 'live.enable', client: testClient})

    // Another query is fetched while the first response is still the one shown
    const other = harness.request({query: '*[_type == "book"]', url: 'https://other'})
    harness.actor.send({type: 'fetch', request: other, reason: {type: 'manual'}})
    expect(harness.fetches).toHaveLength(2)

    // A change to the shown response's documents must not restart that unrelated fetch
    harness.liveEvents.next({type: 'message', id: '1', tags: ['s1:a']})
    expect(harness.fetches).toHaveLength(2)
    expect(harness.fetches[1].signal.aborted).toBe(false)

    // A restart, which carries no tags, does replay the current request
    harness.liveEvents.next({type: 'restart', id: 'r'})
    expect(harness.fetches).toHaveLength(3)
    expect(harness.fetches[1].signal.aborted).toBe(true)
    expect(harness.fetches[2].request.url).toBe('https://other')

    // Once the other response is shown, its own tags drive the refetches
    harness.fetches[2].resolve({result: 2, syncTags: ['s1:b']})
    await waitFor(harness.actor, (snapshot) => snapshot.context.result === 2)
    harness.liveEvents.next({type: 'message', id: '2', tags: ['s1:a']})
    expect(harness.fetches).toHaveLength(3)
    harness.liveEvents.next({type: 'message', id: '3', tags: ['s1:b']})
    expect(harness.fetches).toHaveLength(4)
  })

  it('refetches on a restart event and ignores events without a prior fetch', () => {
    const harness = createHarness()
    harness.actor.send({type: 'live.enable', client: testClient})
    harness.liveEvents.next({type: 'restart', id: 'r'})
    expect(harness.fetches).toHaveLength(0)

    harness.actor.send({type: 'fetch', request: harness.request(), reason: {type: 'manual'}})
    harness.liveEvents.next({type: 'restart', id: 'r'})
    expect(harness.fetches).toHaveLength(2)
    expect(harness.snapshot().context.reason).toEqual({
      type: 'live',
      matchedTags: [],
      eventId: 'r',
    })
  })

  it('passes the live event on to a refetch through the API CDN, so it is not served cached', async () => {
    const harness = createHarness()
    const request = harness.request({
      useCdn: true,
      url: 'https://example.apicdn.sanity.io/v2025-02-19/data/query/test?query=*',
    })
    harness.actor.send({type: 'fetch', request, reason: {type: 'manual'}})
    expect(harness.fetches[0].lastLiveEventId).toBeUndefined()
    harness.fetches[0].resolve({result: 1, syncTags: ['s1:a']})
    await waitFor(harness.actor, (snapshot) => snapshot.matches({request: 'settled'}))

    harness.actor.send({type: 'live.enable', client: testClient})
    harness.liveEvents.next({type: 'message', id: 'event-7', tags: ['s1:a']})
    expect(harness.fetches).toHaveLength(2)
    expect(harness.fetches[1].request).toBe(request)
    expect(harness.fetches[1].lastLiveEventId).toBe('event-7')
  })

  it('refetches after the live connection reconnects, since changes in between sent nothing', () => {
    const harness = createHarness()
    harness.actor.send({type: 'fetch', request: harness.request(), reason: {type: 'manual'}})
    harness.actor.send({type: 'live.enable', client: testClient})
    harness.liveEvents.next({type: 'welcome'})
    expect(harness.fetches).toHaveLength(1)
    harness.liveEvents.next({type: 'reconnect'})
    expect(harness.fetches).toHaveLength(2)
    expect(harness.snapshot().context.reason).toEqual({type: 'live', matchedTags: []})
  })

  it('is connected from the welcome of its subscription until a reconnect, go-away or stop', () => {
    const harness = createHarness()
    const connected = () => selectLiveConnected(harness.snapshot())
    harness.actor.send({type: 'live.enable', client: createTestClient()})
    expect(harness.snapshot().matches({live: 'on'})).toBe(true)
    expect(connected()).toBe(false)

    harness.liveEvents.next({type: 'welcome'})
    expect(connected()).toBe(true)
    harness.liveEvents.next({type: 'message', id: '1', tags: ['s1:a']})
    expect(connected()).toBe(true)

    harness.liveEvents.next({type: 'reconnect'})
    expect(connected()).toBe(false)
    harness.liveEvents.next({type: 'welcome'})
    expect(connected()).toBe(true)
    harness.liveEvents.next({type: 'goaway', id: '2', reason: 'connection limit reached'})
    expect(connected()).toBe(false)
    harness.liveEvents.next({type: 'welcome'})

    // A paused subscription stays up, and a welcome while paused is a reconnect that connects it
    harness.actor.send({type: 'live.pause'})
    expect(connected()).toBe(true)
    harness.liveEvents.next({type: 'reconnect'})
    expect(connected()).toBe(false)
    harness.liveEvents.next({type: 'welcome'})
    expect(connected()).toBe(true)

    // Another client means another subscription, which has to connect first
    harness.actor.send({type: 'live.enable', client: createTestClient()})
    expect(connected()).toBe(false)
    harness.liveEvents.next({type: 'welcome'})
    expect(connected()).toBe(true)

    harness.actor.send({type: 'live.disable'})
    expect(connected()).toBe(false)
    expect(harness.snapshot().context.liveConnected).toBe(false)
  })

  it('is connected when its subscription replays the welcome as it subscribes', () => {
    // The client shares a connection between subscribers, and replays its welcome to later ones
    const machine = queryRunnerMachine.provide({
      actors: {
        liveEvents: fromObservable(() => concat(of<LiveEvent>({type: 'welcome'}), NEVER)),
      },
    })
    const actor = createActor(machine, {input: {tabId: 'tab-1'}})
    actor.start()
    actor.send({type: 'live.enable', client: testClient})
    expect(selectLiveConnected(actor.getSnapshot())).toBe(true)
    actor.stop()
  })

  it('resubscribes when live is re-enabled with a new client and stops when disabled', () => {
    const harness = createHarness()
    harness.actor.send({type: 'live.enable', client: createTestClient()})
    harness.actor.send({type: 'live.enable', client: createTestClient()})
    expect(harness.liveSubscriptionCount()).toBe(2)

    harness.actor.send({type: 'live.disable'})
    expect(harness.snapshot().matches({live: 'off'})).toBe(true)
    expect(harness.liveEvents.observed).toBe(false)
  })

  describe('while paused', () => {
    async function liveHarness() {
      const harness = createHarness()
      const client = createTestClient()
      harness.actor.send({type: 'fetch', request: harness.request(), reason: {type: 'manual'}})
      harness.fetches[0].resolve({result: 1, syncTags: ['s1:a', 's1:b']})
      await waitFor(harness.actor, (snapshot) => snapshot.matches({request: 'settled'}))
      harness.actor.send({type: 'live.enable', client})
      harness.liveEvents.next({type: 'welcome'})
      return {harness, client}
    }

    it('keeps the subscription but buffers relevant events instead of refetching', async () => {
      const {harness} = await liveHarness()
      harness.actor.send({type: 'live.pause'})
      expect(harness.snapshot().matches({live: {on: 'paused'}})).toBe(true)

      harness.liveEvents.next({type: 'message', id: '1', tags: ['s1:other']})
      expect(harness.snapshot().context.liveMissed).toBeUndefined()
      harness.liveEvents.next({type: 'message', id: '2', tags: ['s1:a']})
      harness.liveEvents.next({type: 'message', id: '3', tags: ['s1:b', 's1:a']})
      expect(harness.fetches).toHaveLength(1)
      expect(harness.liveEvents.observed).toBe(true)
      expect(harness.liveSubscriptionCount()).toBe(1)
      expect(harness.snapshot().context.liveMissed).toEqual({
        matchedTags: ['s1:a', 's1:b'],
        eventId: '3',
      })
    })

    it('buffers restart and welcome events, which mean changes may have been missed', async () => {
      const {harness} = await liveHarness()
      harness.actor.send({type: 'live.pause'})
      harness.liveEvents.next({type: 'welcome'})
      expect(harness.snapshot().context.liveMissed).toEqual({matchedTags: [], eventId: undefined})

      harness.liveEvents.next({type: 'restart', id: 'r'})
      expect(harness.fetches).toHaveLength(1)
      expect(harness.snapshot().context.liveMissed).toEqual({matchedTags: [], eventId: 'r'})
    })

    it('refetches once on resume when relevant events arrived', async () => {
      const {harness, client} = await liveHarness()
      harness.actor.send({type: 'live.pause'})
      harness.liveEvents.next({type: 'message', id: '1', tags: ['s1:a']})
      harness.liveEvents.next({type: 'message', id: '2', tags: ['s1:b']})

      harness.actor.send({type: 'live.enable', client})
      expect(harness.snapshot().matches({live: {on: 'active'}})).toBe(true)
      expect(harness.fetches).toHaveLength(2)
      expect(harness.snapshot().context.reason).toEqual({
        type: 'live',
        matchedTags: ['s1:a', 's1:b'],
        eventId: '2',
      })
      expect(harness.snapshot().context.liveMissed).toBeUndefined()
      expect(harness.liveSubscriptionCount()).toBe(1)

      // Live again: the next relevant event refetches straight away
      harness.liveEvents.next({type: 'message', id: '3', tags: ['s1:a']})
      expect(harness.fetches).toHaveLength(3)
    })

    it('stays live without refetching on resume when nothing relevant arrived', async () => {
      const {harness, client} = await liveHarness()
      harness.actor.send({type: 'live.pause'})
      harness.liveEvents.next({type: 'message', id: '1', tags: ['s1:other']})

      harness.actor.send({type: 'live.enable', client})
      expect(harness.snapshot().matches({live: {on: 'active'}})).toBe(true)
      expect(harness.fetches).toHaveLength(1)
      // The reconnect a paused subscription buffers is a plain no-op while active
      harness.liveEvents.next({type: 'welcome'})
      expect(harness.fetches).toHaveLength(1)
    })

    it('drops the buffer when another fetch runs first', async () => {
      const {harness, client} = await liveHarness()
      harness.actor.send({type: 'live.pause'})
      harness.liveEvents.next({type: 'message', id: '1', tags: ['s1:a']})
      harness.actor.send({type: 'fetch', request: harness.request(), reason: {type: 'resume'}})
      expect(harness.snapshot().context.liveMissed).toBeUndefined()

      harness.actor.send({type: 'live.enable', client})
      expect(harness.fetches).toHaveLength(2)
    })

    it('clears the buffer when live is stopped', async () => {
      const {harness, client} = await liveHarness()
      harness.actor.send({type: 'live.pause'})
      harness.liveEvents.next({type: 'message', id: '1', tags: ['s1:a']})
      harness.actor.send({type: 'live.disable'})
      expect(harness.snapshot().matches({live: 'off'})).toBe(true)
      expect(harness.snapshot().context.liveMissed).toBeUndefined()
      expect(harness.liveEvents.observed).toBe(false)

      harness.actor.send({type: 'live.enable', client})
      expect(harness.fetches).toHaveLength(1)
    })

    it('starts over with a new subscription and no buffer for a new client', async () => {
      const {harness} = await liveHarness()
      harness.actor.send({type: 'live.pause'})
      harness.liveEvents.next({type: 'message', id: '1', tags: ['s1:a']})

      harness.actor.send({type: 'live.enable', client: createTestClient()})
      expect(harness.liveSubscriptionCount()).toBe(2)
      expect(harness.snapshot().context.liveMissed).toBeUndefined()
      expect(harness.fetches).toHaveLength(1)
    })
  })

  it('reports live subscription errors and recovers when re-enabled', () => {
    const harness = createHarness()
    harness.actor.send({type: 'live.enable', client: testClient})
    harness.liveEvents.next({type: 'welcome'})
    harness.liveEvents.error(new Error('offline'))

    expect(harness.snapshot().matches({live: 'failed'})).toBe(true)
    expect(harness.snapshot().context.liveError?.message).toBe('offline')
    expect(harness.snapshot().context.liveConnected).toBe(false)

    harness.actor.send({type: 'live.disable'})
    expect(harness.snapshot().matches({live: 'off'})).toBe(true)
    expect(harness.snapshot().context.liveError).toBeUndefined()
  })

  it('gives up after repeated failed connection attempts and retries when re-enabled', () => {
    const harness = createHarness()
    harness.actor.send({type: 'live.enable', client: testClient})

    for (let attempt = 1; attempt < MAX_LIVE_RECONNECTS; attempt++) {
      harness.liveEvents.next({type: 'reconnect'})
      expect(harness.snapshot().matches({live: 'on'})).toBe(true)
    }
    harness.liveEvents.next({type: 'reconnect'})

    expect(harness.snapshot().matches({live: 'failed'})).toBe(true)
    expect(harness.snapshot().context.liveError?.message).toContain('live events endpoint')
    expect(harness.liveEvents.observed).toBe(false)

    harness.actor.send({type: 'live.enable', client: testClient})
    expect(harness.snapshot().matches({live: 'on'})).toBe(true)
    expect(harness.snapshot().context.liveError).toBeUndefined()
    expect(harness.liveSubscriptionCount()).toBe(2)
  })

  it('counts only the failed connection attempts since the last welcome', () => {
    const harness = createHarness()
    harness.actor.send({type: 'live.enable', client: testClient})

    for (let round = 0; round < MAX_LIVE_RECONNECTS; round++) {
      for (let attempt = 1; attempt < MAX_LIVE_RECONNECTS; attempt++) {
        harness.liveEvents.next({type: 'reconnect'})
      }
      harness.liveEvents.next({type: 'welcome'})
    }

    expect(harness.snapshot().matches({live: 'on'})).toBe(true)
    expect(harness.snapshot().context.liveConnected).toBe(true)
  })
})
