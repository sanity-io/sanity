import {type SanityClient} from '@sanity/client'
import {config, firstValueFrom, from, lastValueFrom} from 'rxjs'
import {first} from 'rxjs/operators'
import {describe, expect, it, type Mock, onTestFinished, vi} from 'vitest'

import {type StoreRequestErrorHandler} from '../../requestErrorHandler'
import {viewer} from '../debug/exampleGrants'
import {createGrantsStore} from '../grantsStore'

function createMockClient(data: {requests?: Record<string, any>} = {}): SanityClient {
  const mockConfig = {
    useCdn: false,
    projectId: 'mock-project-id',
    dataset: 'mock-data-set',
    apiVersion: '1',
    url: 'https://mock-project-id.api.sanity.io/v1',
  }

  const requestUriPrefix = `/projects/${mockConfig.projectId}/datasets/${mockConfig.dataset}`

  const mockClient = {
    config: () => mockConfig,
    withConfig: () => mockClient,
    request: vi.fn((opts: {url: string; tag?: string; withCredentials?: boolean}) => {
      const path = opts.url.slice(requestUriPrefix.length)

      if (data?.requests?.[path]) {
        return Promise.resolve(data?.requests?.[path])
      }

      return Promise.resolve(data?.requests?.['*'] || null)
    }),
  }

  return mockClient as any
}

describe('checkDocumentPermission', () => {
  it('takes in a permission and document and returns an observable of PermissionCheckResult', async () => {
    const client = createMockClient({
      requests: {
        '/acl': viewer,
      },
    })

    const {checkDocumentPermission} = createGrantsStore({client, userId: null})

    await expect(
      firstValueFrom(checkDocumentPermission('create', {_id: 'example-id', _type: 'book'})),
    ).resolves.toEqual({
      granted: false,
      reason: 'No matching grants found',
    })

    await expect(
      lastValueFrom(
        checkDocumentPermission('read', {_id: 'example-id', _type: 'book'}).pipe(first()),
      ),
    ).resolves.toEqual({
      granted: true,
      reason: 'Matching grant',
    })

    expect((client.request as Mock).mock.calls).toEqual([
      [
        {
          tag: 'acl.get',
          url: '/projects/mock-project-id/datasets/mock-data-set/acl',
        },
      ],
    ])
  })

  it('delegates request failures to the error handler and recovers when it re-runs the request', async () => {
    const client = createMockClient({
      requests: {
        '/acl': viewer,
      },
    })
    // First attempt fails with a network error; the re-run falls back to
    // the default mock and succeeds.
    const networkError = new Error('Request error while attempting to reach host')
    ;(client.request as Mock).mockRejectedValueOnce(networkError)

    // Ad-hoc handler implementing the recovery contract: re-run a failed
    // retryable request and resolve off the successful attempt.
    const delegated: unknown[] = []
    const errorHandler: StoreRequestErrorHandler = {
      attempt: (thunk, options) =>
        lastValueFrom(from(thunk())).catch((err) => {
          if (!options?.retryable) throw err
          delegated.push(err)
          return lastValueFrom(from(thunk()))
        }),
    }

    const {checkDocumentPermission} = createGrantsStore({client, userId: null, errorHandler})

    // The failure is handed to the handler instead of erroring the
    // permission stream; the stream resolves off the re-run request.
    await expect(
      firstValueFrom(checkDocumentPermission('read', {_id: 'example-id', _type: 'book'})),
    ).resolves.toEqual({
      granted: true,
      reason: 'Matching grant',
    })
    expect(delegated).toEqual([networkError])
    expect(client.request).toHaveBeenCalledTimes(2)
  })

  it('releases its connection after the last check ends without reaching `window`', async () => {
    vi.useFakeTimers()
    onTestFinished(() => {
      vi.useRealTimers()
    })
    const onUnhandledError = vi.fn()
    config.onUnhandledError = onUnhandledError
    onTestFinished(() => {
      config.onUnhandledError = null
    })
    const client = createMockClient({requests: {'/acl': viewer}})
    const {checkDocumentPermission} = createGrantsStore({client, userId: null})

    await firstValueFrom(checkDocumentPermission('read', {_id: 'example-id', _type: 'book'}))
    // The release is delayed, so it can come after the test file has ended, when Vitest's jsdom
    // environment has already removed the event target methods from `window`, the global object.
    vi.stubGlobal('removeEventListener', undefined)
    onTestFinished(() => {
      vi.unstubAllGlobals()
    })
    await vi.runAllTimersAsync()

    expect(onUnhandledError).not.toHaveBeenCalled()
  })
})
