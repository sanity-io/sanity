import {type SanityClient} from '@sanity/client'
import {type CurrentUserAttribute} from '@sanity/types'
import {config, firstValueFrom, from, lastValueFrom} from 'rxjs'
import {first} from 'rxjs/operators'
import {describe, expect, it, type Mock, onTestFinished, vi} from 'vitest'

import {type StoreRequestErrorHandler} from '../../requestErrorHandler'
import {viewer} from '../debug/exampleGrants'
import {createGrantsStore} from '../grantsStore'
import {type Grant} from '../types'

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

const LOCALES: CurrentUserAttribute[] = [
  {key: 'locales', type: 'string-array', value: ['en', 'es']},
]

const ATTRIBUTE_GRANT: Grant = {
  filter: '_type == "book" && language in user::attributes().locales',
  permissions: ['read', 'update'],
}

function storeWithAcl(
  grants: Grant[],
  options: {userId?: string | null; userAttributes?: CurrentUserAttribute[]} = {},
) {
  return createGrantsStore({
    client: createMockClient({requests: {'/acl': grants}}),
    userId: options.userId ?? 'user-1',
    userAttributes: options.userAttributes,
  })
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

  it('grants access when the document matches the user::attributes() filter', async () => {
    const {checkDocumentPermission} = storeWithAcl([ATTRIBUTE_GRANT], {userAttributes: LOCALES})

    await expect(
      firstValueFrom(
        checkDocumentPermission('read', {_id: 'book-1', _type: 'book', language: 'en'}),
      ),
    ).resolves.toEqual({
      granted: true,
      reason: 'Matching grant',
    })
  })

  it('denies access when the document is outside the user::attributes() filter', async () => {
    const {checkDocumentPermission} = storeWithAcl([ATTRIBUTE_GRANT], {userAttributes: LOCALES})

    await expect(
      firstValueFrom(
        checkDocumentPermission('read', {_id: 'book-1', _type: 'book', language: 'fr'}),
      ),
    ).resolves.toEqual({
      granted: false,
      reason: 'No matching grants found',
    })
  })

  it('does not throw when a user::attributes() grant is checked without attributes', async () => {
    const {checkDocumentPermission} = storeWithAcl([ATTRIBUTE_GRANT])

    await expect(
      firstValueFrom(
        checkDocumentPermission('read', {_id: 'book-1', _type: 'book', language: 'en'}),
      ),
    ).resolves.toEqual({
      granted: false,
      reason: 'No matching grants found',
    })
  })

  it('grants access for a match filter that uses user::attributes()', async () => {
    const {checkDocumentPermission} = storeWithAcl(
      [
        {
          filter:
            '(_type match "b2b*") && defined(language) && language in user::attributes().locales',
          permissions: ['read'],
        },
      ],
      {userAttributes: LOCALES},
    )

    await expect(
      firstValueFrom(
        checkDocumentPermission('read', {_id: 'book-1', _type: 'b2bBook', language: 'en'}),
      ),
    ).resolves.toEqual({
      granted: true,
      reason: 'Matching grant',
    })
  })

  it('grants access for a user::attributes() equality filter', async () => {
    const {checkDocumentPermission} = storeWithAcl(
      [{filter: '_type == "post" && branch == user::attributes().branch', permissions: ['read']}],
      {userAttributes: [{key: 'branch', type: 'string', value: 'berlin'}]},
    )

    await expect(
      firstValueFrom(
        checkDocumentPermission('read', {_id: 'post-1', _type: 'post', branch: 'berlin'}),
      ),
    ).resolves.toEqual({
      granted: true,
      reason: 'Matching grant',
    })
  })

  it('matches documents without the field when an equality filter uses a missing attribute', async () => {
    const {checkDocumentPermission} = storeWithAcl([
      {filter: '_type == "post" && branch == user::attributes().branch', permissions: ['read']},
    ])

    await expect(
      firstValueFrom(checkDocumentPermission('read', {_id: 'post-1', _type: 'post'})),
    ).resolves.toEqual({
      granted: true,
      reason: 'Matching grant',
    })
    await expect(
      firstValueFrom(
        checkDocumentPermission('read', {_id: 'post-2', _type: 'post', branch: 'berlin'}),
      ),
    ).resolves.toEqual({
      granted: false,
      reason: 'No matching grants found',
    })
  })

  it('still honours other grants when a user::attributes() grant does not match', async () => {
    const {checkDocumentPermission} = storeWithAcl(
      [ATTRIBUTE_GRANT, {filter: '_id in path("**")', permissions: ['read']}],
      {userAttributes: LOCALES},
    )

    await expect(
      firstValueFrom(
        checkDocumentPermission('read', {_id: 'book-1', _type: 'book', language: 'fr'}),
      ),
    ).resolves.toEqual({
      granted: true,
      reason: 'Matching grant',
    })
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
