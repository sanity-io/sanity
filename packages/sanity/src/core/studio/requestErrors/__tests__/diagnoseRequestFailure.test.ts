import {ClientError, type SanityClient} from '@sanity/client'
import QuickLRU from 'quick-lru'
import {afterEach, describe, expect, it, vi} from 'vitest'

import {type CorsCheckCache} from '../../workspaces/corsCheck'
import {createRequestFailureProbe, type DatasetListCache} from '../diagnoseRequestFailure'

type ListDatasets = () => Promise<unknown>

const listUnavailable: ListDatasets = () => Promise.reject(new Error('Unavailable'))

function fakeClient(request: ListDatasets): SanityClient {
  return {
    request,
    config: () => ({
      projectId: 'abc123',
      dataset: 'test',
      apiHost: 'https://api.sanity.io',
      url: 'https://abc123.api.sanity.io/v1',
    }),
  } as unknown as SanityClient
}

function makeCache(): CorsCheckCache {
  return new QuickLRU({maxAge: 1000 * 60 * 2, maxSize: 200})
}

function makeDatasetListCache(): DatasetListCache {
  return new QuickLRU({maxAge: 10_000, maxSize: 200})
}

function createProbe(listDatasets = listUnavailable, datasetListCache = makeDatasetListCache()) {
  return createRequestFailureProbe(fakeClient(listDatasets), makeCache(), datasetListCache)
}

function clientError(
  statusCode: number,
  body: Record<string, unknown>,
  url = 'https://abc123.api.sanity.io/v1/foo',
): ClientError {
  return new ClientError({
    statusCode,
    headers: {},
    body,
    url,
    method: 'GET',
  } as never)
}

/** The 404 the dataset `/acl` endpoint answers with when the dataset doesn't exist. */
function aclNotFoundError(dataset: string): ClientError {
  return clientError(
    404,
    {
      statusCode: 404,
      error: 'Not Found',
      message: `Dataset not found - Dataset "${dataset}" not found for project ID "abc123"`,
    },
    `https://abc123.api.sanity.io/v2021-06-07/projects/abc123/datasets/${dataset}/acl?tag=sanity.studio.acl.get`,
  )
}

function networkError(): Error {
  return Object.assign(new Error('Failed to fetch'), {isNetworkError: true})
}

/** Mock `fetch` for the `/check/cors` probe with a given status + body. */
function mockCorsFetch(status: number, body: unknown) {
  globalThis.fetch = vi.fn(
    async () => ({ok: status >= 200 && status < 300, status, json: async () => body}) as Response,
  ) as never
}

describe('createRequestFailureProbe', () => {
  const originalFetch = globalThis.fetch
  afterEach(() => {
    globalThis.fetch = originalFetch
    vi.restoreAllMocks()
  })

  it('classifies a structured project-not-found 404 (no network probe)', async () => {
    const probe = createProbe()
    const err = clientError(404, {error: 'Not Found', attributes: {type: 'project'}})
    expect(await probe(err)).toEqual({type: 'project-not-found'})
  })

  it('classifies a structured dataset-not-found 404', async () => {
    const probe = createProbe()
    const err = clientError(404, {error: 'Dataset not found'})
    expect(await probe(err)).toEqual({type: 'dataset-not-found'})
  })

  it('classifies a dataset-not-found 404 from the dataset acl endpoint', async () => {
    const probe = createProbe(async () => [{name: 'production', addonFor: null}])
    expect(await probe(aclNotFoundError('test'))).toEqual({type: 'dataset-not-found'})
  })

  it.each([
    ['an acl 404', aclNotFoundError('test')],
    ['a structured dataset-not-found 404', clientError(404, {error: 'Dataset not found'})],
  ])('returns unknown for %s when the configured dataset exists', async (_, err) => {
    const probe = createProbe(async () => [{name: 'test', addonFor: null}])
    expect(await probe(err)).toEqual({type: 'unknown'})
  })

  it.each([
    ['fails', listUnavailable],
    ['is not a list', async () => ({datasets: []})],
  ])(
    'reports a missing dataset without a suggestion when the dataset list %s',
    async (_, listDatasets) => {
      const probe = createProbe(listDatasets)
      expect(await probe(aclNotFoundError('test'))).toEqual({type: 'dataset-not-found'})
    },
  )

  it('suggests a dataset with a similar name, but not an add-on dataset', async () => {
    const probe = createProbe(async () => [
      {name: 'test-comments', addonFor: 'tests'},
      {name: 'tests', addonFor: null},
    ])
    const expected = {type: 'dataset-not-found', suggestedDataset: 'tests'}
    expect(await probe(aclNotFoundError('test'))).toEqual(expected)
    expect(await probe(clientError(404, {error: 'Dataset not found'}))).toEqual(expected)
  })

  it('lists the datasets once for requests that fail together', async () => {
    const listDatasets = vi.fn(async () => [{name: 'production', addonFor: null}])
    const probe = createProbe(listDatasets)
    await Promise.all([probe(aclNotFoundError('test')), probe(aclNotFoundError('test'))])
    expect(listDatasets).toHaveBeenCalledOnce()
  })

  it('does not reuse the dataset list of another client', async () => {
    // Clients for the same project can have different credentials, and see different datasets.
    const cache = makeDatasetListCache()
    const err = aclNotFoundError('test')
    expect(await createProbe(listUnavailable, cache)(err)).toEqual({type: 'dataset-not-found'})
    expect(await createProbe(async () => [{name: 'tests', addonFor: null}], cache)(err)).toEqual({
      type: 'dataset-not-found',
      suggestedDataset: 'tests',
    })
  })

  it('classifies a missing project from the dataset acl endpoint as project-not-found', async () => {
    const probe = createProbe()
    const err = clientError(
      404,
      {error: 'Not Found', attributes: {type: 'project'}},
      'https://abc123.api.sanity.io/v2021-06-07/projects/abc123/datasets/test/acl',
    )
    expect(await probe(err)).toEqual({type: 'project-not-found'})
  })

  it('ignores an acl 404 for another dataset than the configured one', async () => {
    // The add-on dataset for comments and tasks is read through the workspace client, and can be
    // missing without anything being wrong with the workspace.
    const listDatasets = vi.fn(async () => [{name: 'production', addonFor: null}])
    const probe = createProbe(listDatasets)
    expect(await probe(aclNotFoundError('test-comments'))).toEqual({type: 'unknown'})
    expect(listDatasets).not.toHaveBeenCalled()
  })

  it('probes /check/cors on a network error and reports project-not-found', async () => {
    mockCorsFetch(404, {errorCode: 'SIO-404-PNF', message: 'Project not found'})
    const probe = createProbe()
    expect(await probe(networkError())).toEqual({type: 'project-not-found'})
  })

  it('probes /check/cors on a network error and reports a CORS misconfig', async () => {
    mockCorsFetch(200, {result: {allowed: false, withCredentials: false}})
    const probe = createProbe()
    expect(await probe(networkError())).toEqual({
      type: 'cors',
      allowed: false,
      withCredentials: false,
    })
  })

  it('returns unknown when CORS is fully satisfied (not the cause)', async () => {
    mockCorsFetch(200, {result: {allowed: true, withCredentials: true}})
    const probe = createProbe()
    expect(await probe(networkError())).toEqual({type: 'unknown'})
  })

  it('returns unknown for a non-network, non-config error', async () => {
    const probe = createProbe()
    expect(await probe(clientError(500, {error: 'boom'}))).toEqual({type: 'unknown'})
    expect(await probe(new Error('nope'))).toEqual({type: 'unknown'})
  })

  it('does not probe /check/cors for timeouts, including leftover get-it v8 codes', async () => {
    const fetchSpy = vi.fn()
    globalThis.fetch = fetchSpy as never
    const probe = createProbe()

    expect(
      await probe(
        Object.assign(new Error('The operation was aborted due to timeout'), {
          name: 'TimeoutError',
        }),
      ),
    ).toEqual({type: 'unknown'})
    expect(
      await probe(
        Object.assign(new Error('Socket timed out on request to https://x.api.sanity.io/…'), {
          code: 'ESOCKETTIMEDOUT',
        }),
      ),
    ).toEqual({type: 'unknown'})
    expect(await probe(Object.assign(new Error('connect ETIMEDOUT'), {code: 'ETIMEDOUT'}))).toEqual(
      {
        type: 'unknown',
      },
    )

    expect(fetchSpy).not.toHaveBeenCalled()
  })
})
