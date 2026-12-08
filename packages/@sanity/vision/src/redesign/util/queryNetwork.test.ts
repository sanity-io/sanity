import {createClient} from '@sanity/client'
import {afterEach, describe, expect, it, vi} from 'vitest'

import {
  encodedQuerySize,
  QUERY_URL_SIZE_LIMIT,
  queryRequestMethod,
} from '../../util/queryRequestMethod'
import {fetchWithNetwork, localRoundTrip, parseServerTiming, readLocalAnswer} from './queryNetwork'

function respond(body: unknown, headers: Record<string, string>, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {'content-type': 'application/json', ...headers},
  })
}

const client = createClient({
  projectId: 'abc123',
  dataset: 'production',
  apiVersion: '2025-02-19',
  useCdn: false,
  token: 'sk-test',
  ignoreBrowserTokenWarning: true,
})

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('fetchWithNetwork', () => {
  it('runs the query through the client and reads how the response travelled', async () => {
    const fetchMock = vi.fn(async (_input: RequestInfo | URL, _init?: RequestInit) =>
      respond(
        {query: '*', result: [1], ms: 3},
        {
          'traceparent': '00-aaaa1111-bbbb-01',
          'x-sanity-shard': 'gcp-eu-w1-01-prod-1028',
          'cache-control': 'private, max-age=60, stale-while-revalidate=15',
        },
      ),
    )
    vi.stubGlobal('fetch', fetchMock)

    const first = await fetchWithNetwork(
      client,
      '*',
      {},
      {filterResponse: false, useCdn: true, tag: 'vision'},
    )
    expect(first.response).toMatchObject({result: [1], ms: 3})
    expect(first.network).toEqual({
      method: 'GET',
      viaCdn: true,
      cacheHit: false,
      shard: 'gcp-eu-w1-01-prod-1028',
      traceId: 'aaaa1111',
      cacheControl: 'private, max-age=60, stale-while-revalidate=15',
      headersMs: expect.any(Number),
    })
    expect(first.network?.headersMs).toBeGreaterThanOrEqual(0)
    const [url, init] = fetchMock.mock.calls[0]
    expect(String(url)).toMatch(
      /^https:\/\/abc123\.apicdn\.sanity\.io\/v2025-02-19\/data\/query\/production\?/,
    )
    expect(String(url)).toContain('tag=vision')
    // The browser revalidates, so a cached answer is the CDN's; the client's credentials stay
    expect(init?.cache).toBe('no-cache')
    expect(new Headers(init?.headers).get('authorization')).toBe('Bearer sk-test')

    // The CDN answering from its cache repeats the trace of the response it cached
    const second = await fetchWithNetwork(client, '*', {}, {filterResponse: false, useCdn: true})
    expect(second.network).toMatchObject({viaCdn: true, cacheHit: true, traceId: 'aaaa1111'})
  })

  it('tells the API from the CDN, where no answer is a cache hit', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () =>
        respond({query: '*', result: [], ms: 1}, {traceparent: '00-cccc2222-dddd-01'}),
      ),
    )
    const first = await fetchWithNetwork(client, '*', {}, {filterResponse: false})
    const again = await fetchWithNetwork(client, '*', {}, {filterResponse: false})
    expect(first.network).toMatchObject({viaCdn: false, cacheHit: false, traceId: 'cccc2222'})
    expect(again.network).toMatchObject({viaCdn: false, cacheHit: false})
    expect(first.network?.shard).toBeUndefined()
  })

  it('sends the query as the installed client does at the URL size limit, and reports the method', async () => {
    const fetchMock = vi.fn(async (_input: RequestInfo | URL, _init?: RequestInit) =>
      respond({query: '*', result: [], ms: 1}, {traceparent: '00-eeee3333-ffff-01'}),
    )
    vi.stubGlobal('fetch', fetchMock)
    // `*` is not percent-encoded, so `?query=` plus the stars is the string the client measures
    const queryOfEncodedSize = (size: number) => '*'.repeat(size - '?query='.length)
    const under = queryOfEncodedSize(QUERY_URL_SIZE_LIMIT - 1)
    const at = queryOfEncodedSize(QUERY_URL_SIZE_LIMIT)
    expect(encodedQuerySize(under, {})).toBe(11263)
    expect(encodedQuerySize(at, {})).toBe(11264)

    // One short of the limit: GET, query and params in the URL
    const {network: underNetwork} = await fetchWithNetwork(
      client,
      under,
      {},
      {filterResponse: false, tag: 'vision'},
    )
    const [underUrl, underInit] = fetchMock.mock.calls[0]
    expect(underInit?.method).toBe('GET')
    expect(underInit?.body).toBeUndefined()
    expect(new URL(String(underUrl)).searchParams.get('query')).toBe(under)
    expect(underNetwork?.method).toBe('GET')
    expect(queryRequestMethod(under, {})).toBe('GET')

    // At the limit: POST, `{query, params}` as a JSON body, only the options left in the URL
    const {network: atNetwork} = await fetchWithNetwork(
      client,
      at,
      {id: 1},
      {filterResponse: false, perspective: 'published', tag: 'vision'},
    )
    const [atUrl, atInit] = fetchMock.mock.calls[1]
    expect(atInit?.method).toBe('POST')
    expect(JSON.parse(String(atInit?.body))).toEqual({query: at, params: {id: 1}})
    const atSearchParams = new URL(String(atUrl)).searchParams
    expect(atSearchParams.has('query')).toBe(false)
    expect(atSearchParams.has('$id')).toBe(false)
    expect(atSearchParams.get('perspective')).toBe('published')
    expect(atSearchParams.get('tag')).toBe('vision')
    expect(atNetwork?.method).toBe('POST')
    expect(queryRequestMethod(at, {id: 1})).toBe('POST')
  })

  it('rejects a 200 response whose body is not JSON instead of reading it as an empty result', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(
        async () =>
          new Response('<html><body>\n  <h1>502 Bad Gateway</h1>\n</body></html>', {
            status: 200,
            headers: {'content-type': 'text/html'},
          }),
      ),
    )
    await expect(fetchWithNetwork(client, '*', {}, {filterResponse: false})).rejects.toThrow(
      'The response was not valid JSON. Received: <html><body> <h1>502 Bad Gateway</h1> </body></html>',
    )
  })

  it('rejects an empty 200 response', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => new Response('', {status: 200})),
    )
    await expect(fetchWithNetwork(client, '*', {}, {filterResponse: false})).rejects.toThrow(
      'The response was not valid JSON: the body was empty.',
    )
  })

  it('keeps a query that returned null a success', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => respond({query: '*[0]', result: null, ms: 2}, {})),
    )
    const {response} = await fetchWithNetwork(client, '*[0]', {}, {filterResponse: false})
    expect(response.result).toBeNull()
  })

  it('rejects with the client’s own errors', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () =>
        respond(
          {
            error: {
              type: 'queryParseError',
              description: 'unexpected token',
              query: '*[',
              start: 1,
              end: 2,
            },
          },
          {},
          400,
        ),
      ),
    )
    await expect(fetchWithNetwork(client, '*[', {}, {filterResponse: false})).rejects.toMatchObject(
      {
        statusCode: 400,
        details: {description: 'unexpected token'},
        message: expect.stringContaining('GROQ query parse error'),
      },
    )
  })
})

describe('parseServerTiming', () => {
  it('reads names, durations and quoted descriptions', () => {
    expect(
      parseServerTiming(
        'wasm;dur=1.84;desc="Query in WebAssembly", route;dur=3.10;desc="Service worker to store and back"',
      ),
    ).toEqual([
      {name: 'wasm', dur: 1.84, desc: 'Query in WebAssembly'},
      {name: 'route', dur: 3.1, desc: 'Service worker to store and back'},
    ])
  })

  it('tolerates spacing, case, unquoted values, escapes, separators in quotes and junk', () => {
    expect(
      parseServerTiming(
        ' cache ; DESC=Hit ; DUR = 2 ,, ;dur=1, "bad";dur=1, db;dur=abc;desc="a, \\"b\\"; c", total',
      ),
    ).toEqual([
      {name: 'cache', dur: 2, desc: 'Hit'},
      {name: 'db', desc: 'a, "b"; c'},
      {name: 'total'},
    ])
  })

  it('keeps the first of repeated params, and reads nothing from an empty header', () => {
    expect(parseServerTiming('a;dur=1;dur=2;desc=x;desc=y')).toEqual([
      {name: 'a', dur: 1, desc: 'x'},
    ])
    expect(parseServerTiming('')).toEqual([])
    expect(parseServerTiming(null)).toEqual([])
  })
})

describe('readLocalAnswer', () => {
  it('reads nothing from an answer groq-store-wasm did not give', () => {
    expect(readLocalAnswer(new Headers({'server-timing': 'wasm;dur=1'}))).toBeUndefined()
    expect(readLocalAnswer(new Headers({'x-groq-wasm': 'miss'}))).toBeUndefined()
  })

  it('reads a hit without the 0.3.1 headers', () => {
    expect(readLocalAnswer(new Headers({'x-groq-wasm': 'hit'}))).toEqual({
      documents: undefined,
      memoryBytes: undefined,
      timings: [],
    })
  })

  it('reads the size of the store and its timings in order, ignoring unknown names', () => {
    expect(
      readLocalAnswer(
        new Headers({
          'x-groq-wasm': 'HIT',
          'x-groq-wasm-documents': '51226',
          'x-groq-wasm-memory': '302841856',
          'server-timing':
            'route;dur=3.1;desc="Service worker to store and back", other;dur=9, execute;dur=1.2, wasm;dur=1.84;desc="Query in WebAssembly", parse;desc="no duration"',
        }),
      ),
    ).toEqual({
      documents: 51226,
      memoryBytes: 302841856,
      timings: [
        {name: 'wasm', dur: 1.84, desc: 'Query in WebAssembly'},
        {name: 'execute', dur: 1.2},
        {name: 'route', dur: 3.1, desc: 'Service worker to store and back'},
      ],
    })
  })

  it('ignores counts that are not numbers', () => {
    expect(
      readLocalAnswer(
        new Headers({
          'x-groq-wasm': 'hit',
          'x-groq-wasm-documents': 'lots',
          'x-groq-wasm-memory': '',
        }),
      ),
    ).toEqual({documents: undefined, memoryBytes: undefined, timings: []})
  })
})

describe('localRoundTrip', () => {
  const timings = [
    {name: 'wasm', dur: 1.8, desc: 'Query in WebAssembly'},
    {name: 'execute', dur: 1.2},
    {name: 'route', dur: 2.5, desc: 'Service worker to store and back'},
  ]

  it('splits the round trip into rows that add up to it, with the query inside the route', () => {
    const rows = localRoundTrip(10, {timings}, 7)
    expect(rows).toEqual([
      {name: 'browser', dur: 4.5, depth: 0},
      {name: 'route', dur: 2.5, desc: 'Service worker to store and back', depth: 0},
      {name: 'wasm', dur: 1.8, desc: 'Query in WebAssembly', depth: 1},
      {name: 'execute', dur: 1.2, depth: 2},
      {name: 'page', dur: 3, depth: 0},
    ])
    const top = rows.filter((row) => row.depth === 0).reduce((sum, row) => sum + row.dur, 0)
    expect(top).toBeCloseTo(10)
  })

  it('leaves out what it cannot work out', () => {
    // Headers not timed: only groq-store-wasm's own rows
    expect(localRoundTrip(10, {timings}, undefined).map((row) => row.name)).toEqual([
      'route',
      'wasm',
      'execute',
    ])
    // A groq-store-wasm without the route timing: the query is the top level, and no browser row
    expect(localRoundTrip(10, {timings: timings.slice(0, 2)}, 7)).toEqual([
      {name: 'wasm', dur: 1.8, desc: 'Query in WebAssembly', depth: 0},
      {name: 'execute', dur: 1.2, depth: 1},
      {name: 'page', dur: 3, depth: 0},
    ])
  })

  it('never shows a negative duration from clocks that disagree', () => {
    expect(localRoundTrip(5, {timings}, 2)[0]).toEqual({name: 'browser', dur: 0, depth: 0})
    expect(localRoundTrip(1, {timings}, 2).at(-1)).toEqual({name: 'page', dur: 0, depth: 0})
  })
})
