import {ClientError} from '@sanity/client'
import {act, renderHook, waitFor} from '@testing-library/react'
import {StrictMode} from 'react'
import {afterEach, beforeEach, describe, expect, it, vi} from 'vitest'

import {getAuthTokenStorageKey} from '../../../store/auth/legacy/constants'
import {
  readUnclaimedProjectRecord,
  readUnclaimedProjectSnoozedAt,
  writeUnclaimedProjectRecord,
  writeUnclaimedProjectSnoozedAt,
} from '../../../store/auth/legacy/unclaimedProjectStorage'
import {useUnclaimedProject} from '../useUnclaimedProject'

const {mockLogout, mockRequest, mockUseClient, mockUseWorkspace} = vi.hoisted(() => ({
  mockLogout: vi.fn(),
  mockRequest: vi.fn(),
  mockUseClient: vi.fn(),
  mockUseWorkspace: vi.fn(),
}))

const defaultClient = {config: () => ({apiHost: 'https://api.sanity.io'}), request: mockRequest}

vi.mock('../../workspace', () => ({useWorkspace: mockUseWorkspace}))
vi.mock('../../../hooks/useClient', () => ({useClient: mockUseClient}))
vi.mock('../../../util/supportsLocalStorage', () => ({supportsLocalStorage: true}))

const PROJECT_ID = 'test-project'
const CLAIM_URL = 'https://www.sanity.io/manage/claim/some-claim-token'
const CREATED_AT = '2026-07-24T00:00:00.000Z'
const TTL_MS = 72 * 3_600_000

const ROBOT_USER = {id: 'robot', provider: 'sanity-token'}
const HUMAN_USER = {id: 'human', provider: 'google'}
const UNCLAIMED_USER = {roles: [{name: 'anonymous-robot'}]}
const CLAIMED_USER = {roles: [{name: 'editor'}]}

const mockFetch = vi.fn()

function lookupResponse(status: number, body?: unknown): Response {
  return {
    ok: status >= 200 && status < 300,
    status,
    json: () => Promise.resolve(body),
  } as Response
}

function clientError(statusCode: number, errorCode?: string): ClientError {
  return new ClientError({
    statusCode,
    headers: {},
    body: errorCode ? {errorCode, statusCode} : {statusCode},
    method: 'GET',
    statusMessage: statusCode === 401 ? 'Unauthorized' : 'Error',
    url: 'https://api.sanity.io/v2026-11-24/users/me',
  })
}

function mockApi({
  project = () => Promise.resolve({createdAt: CREATED_AT}),
  usersMe = () => Promise.resolve(UNCLAIMED_USER),
}: {
  project?: () => Promise<unknown>
  usersMe?: () => Promise<unknown>
} = {}) {
  mockRequest.mockImplementation(({url}: {url: string}) => {
    if (url === '/users/me') return usersMe()
    if (url === `/projects/${PROJECT_ID}`) return project()
    return Promise.reject(new Error(`Unexpected request: ${url}`))
  })
}

const requestsTo = (url: string) => mockRequest.mock.calls.filter(([opts]) => opts.url === url)

describe('useUnclaimedProject', () => {
  beforeEach(() => {
    localStorage.clear()
    mockLogout.mockResolvedValue(undefined)
    mockUseClient.mockReturnValue(defaultClient)
    mockUseWorkspace.mockReturnValue({
      auth: {logout: mockLogout},
      currentUser: ROBOT_USER,
      projectId: PROJECT_ID,
    })
    mockApi()
    vi.stubGlobal('fetch', mockFetch)
    mockFetch.mockResolvedValue(lookupResponse(429))
  })

  afterEach(() => {
    vi.unstubAllGlobals()
    vi.clearAllMocks()
  })

  it('stays quiet for a human session', () => {
    mockUseWorkspace.mockReturnValue({currentUser: HUMAN_USER, projectId: PROJECT_ID})

    const {result} = renderHook(() => useUnclaimedProject())

    expect(result.current).toBeUndefined()
    expect(mockRequest).not.toHaveBeenCalled()
  })

  it('reports unclaimed with the stored claim URL without fetching the project when expiry is stored', async () => {
    writeUnclaimedProjectRecord(PROJECT_ID, {
      claimUrl: CLAIM_URL,
      expiresAt: '2026-07-27T00:00:00.000Z',
      lastLookupAt: new Date().toISOString(),
    })

    const {result} = renderHook(() => useUnclaimedProject())

    await waitFor(() =>
      expect(result.current).toEqual({
        status: 'unclaimed',
        claimUrl: CLAIM_URL,
        expiresAt: new Date('2026-07-27T00:00:00.000Z'),
        claimLinkSpent: false,
      }),
    )
    expect(mockUseClient).toHaveBeenCalledWith({apiVersion: 'v2026-11-24'})
    expect(mockRequest).toHaveBeenCalledExactlyOnceWith({
      url: '/users/me',
      query: {includeRoles: 'true'},
      tag: 'unclaimed-project',
    })
    expect(mockFetch).not.toHaveBeenCalled()
  })

  it('strips the studio request handler when the client supports withConfig', async () => {
    const probeRequest = vi.fn().mockResolvedValue(UNCLAIMED_USER)
    const withConfig = vi.fn().mockReturnValue({...defaultClient, request: probeRequest})
    mockUseClient.mockReturnValue({...defaultClient, withConfig})
    writeUnclaimedProjectRecord(PROJECT_ID, {
      claimUrl: CLAIM_URL,
      expiresAt: '2026-07-27T00:00:00.000Z',
      lastLookupAt: new Date().toISOString(),
    })

    const {result} = renderHook(() => useUnclaimedProject())

    await waitFor(() => expect(result.current?.status).toBe('unclaimed'))
    expect(withConfig).toHaveBeenCalledWith({requestHandler: undefined})
    expect(probeRequest).toHaveBeenCalledExactlyOnceWith({
      url: '/users/me',
      query: {includeRoles: 'true'},
      tag: 'unclaimed-project',
    })
    expect(mockRequest).not.toHaveBeenCalled()
  })

  it('derives expiry from createdAt + 72h without a stored record, and never calls the lookup', async () => {
    const {result} = renderHook(() => useUnclaimedProject())

    await waitFor(() =>
      expect(result.current).toEqual({
        status: 'unclaimed',
        claimUrl: undefined,
        expiresAt: new Date(new Date(CREATED_AT).getTime() + TTL_MS),
        claimLinkSpent: false,
      }),
    )
    expect(requestsTo(`/projects/${PROJECT_ID}`)).toHaveLength(1)
    expect(mockFetch).not.toHaveBeenCalled()
  })

  it('matches anonymous-robot when resourceId matches the project and ignores other projects', async () => {
    mockApi({
      usersMe: () => Promise.resolve({roles: [{name: 'anonymous-robot', resourceId: PROJECT_ID}]}),
    })
    const {result, unmount} = renderHook(() => useUnclaimedProject())
    await waitFor(() => expect(result.current?.status).toBe('unclaimed'))
    unmount()

    mockApi({
      usersMe: () =>
        Promise.resolve({roles: [{name: 'anonymous-robot', resourceId: 'other-project'}]}),
    })
    writeUnclaimedProjectRecord(PROJECT_ID, {claimUrl: CLAIM_URL})
    renderHook(() => useUnclaimedProject())
    await waitFor(() => expect(mockLogout).toHaveBeenCalledOnce())
  })

  it('clears mint provenance and redirects to login when the project is claimed', async () => {
    mockApi({usersMe: () => Promise.resolve(CLAIMED_USER)})
    writeUnclaimedProjectRecord(PROJECT_ID, {claimUrl: CLAIM_URL})
    writeUnclaimedProjectSnoozedAt(PROJECT_ID, new Date().toISOString())

    const {result} = renderHook(() => useUnclaimedProject())

    await waitFor(() => expect(mockLogout).toHaveBeenCalledOnce())
    expect(result.current).toBeUndefined()
    expect(readUnclaimedProjectRecord(PROJECT_ID)).toBeUndefined()
    expect(readUnclaimedProjectSnoozedAt(PROJECT_ID)).toBeUndefined()
  })

  it('keeps mint provenance until logout has cleared the robot session', async () => {
    let resolveLogout: (() => void) | undefined
    mockLogout.mockReturnValue(
      new Promise<void>((resolve) => {
        resolveLogout = resolve
      }),
    )
    mockApi({usersMe: () => Promise.resolve(CLAIMED_USER)})
    writeUnclaimedProjectRecord(PROJECT_ID, {claimUrl: CLAIM_URL})

    const {result} = renderHook(() => useUnclaimedProject())

    await waitFor(() => expect(mockLogout).toHaveBeenCalledOnce())
    expect(result.current).toBeUndefined()
    expect(readUnclaimedProjectRecord(PROJECT_ID)).toEqual({claimUrl: CLAIM_URL})

    resolveLogout?.()

    await waitFor(() => expect(readUnclaimedProjectRecord(PROJECT_ID)).toBeUndefined())
  })

  it('keeps mint provenance when logout rejects', async () => {
    mockLogout.mockRejectedValue(new Error('logout failed'))
    mockApi({usersMe: () => Promise.resolve(CLAIMED_USER)})
    writeUnclaimedProjectRecord(PROJECT_ID, {claimUrl: CLAIM_URL})

    renderHook(() => useUnclaimedProject())

    await waitFor(() => expect(mockLogout).toHaveBeenCalledOnce())
    expect(readUnclaimedProjectRecord(PROJECT_ID)).toEqual({claimUrl: CLAIM_URL})
  })

  it('stays quiet for a regular robot-token session on a claimed project', async () => {
    mockApi({usersMe: () => Promise.resolve(CLAIMED_USER)})

    const {result} = renderHook(() => useUnclaimedProject())

    await waitFor(() =>
      expect(mockRequest).toHaveBeenCalledExactlyOnceWith({
        url: '/users/me',
        query: {includeRoles: 'true'},
        tag: 'unclaimed-project',
      }),
    )
    expect(result.current).toBeUndefined()
    expect(mockLogout).not.toHaveBeenCalled()
  })

  it.each([
    ['404', {statusCode: 404}],
    ['401 SIO-401-ANF', clientError(401, 'SIO-401-ANF')],
    ['401 SIO-401-AEX', clientError(401, 'SIO-401-AEX')],
  ])('reports expired and logs out on %s with mint provenance', async (_, error) => {
    mockApi({usersMe: () => Promise.reject(error)})
    writeUnclaimedProjectRecord(PROJECT_ID, {claimUrl: CLAIM_URL})
    localStorage.setItem(getAuthTokenStorageKey(PROJECT_ID), JSON.stringify({token: 'sk-dead'}))

    const {result} = renderHook(() => useUnclaimedProject())

    await waitFor(() => expect(result.current).toEqual({status: 'expired'}))
    expect(readUnclaimedProjectRecord(PROJECT_ID)).toBeUndefined()
    expect(localStorage.getItem(getAuthTokenStorageKey(PROJECT_ID))).toBeNull()
    expect(mockLogout).toHaveBeenCalledOnce()
  })

  it.each([
    ['404', {statusCode: 404}],
    ['401 SIO-401-ANF', clientError(401, 'SIO-401-ANF')],
  ])(
    'does not expire a regular robot-token session with no mint provenance (%s)',
    async (_, error) => {
      mockApi({usersMe: () => Promise.reject(error)})
      localStorage.setItem(getAuthTokenStorageKey(PROJECT_ID), JSON.stringify({token: 'sk-live'}))

      const {result} = renderHook(() => useUnclaimedProject())

      await waitFor(() => expect(mockRequest).toHaveBeenCalled())
      expect(result.current).toBeUndefined()
      expect(localStorage.getItem(getAuthTokenStorageKey(PROJECT_ID))).not.toBeNull()
      expect(mockLogout).not.toHaveBeenCalled()
    },
  )

  it('keeps mint credentials on a resource-level unauthorized response', async () => {
    mockApi({usersMe: () => Promise.reject(clientError(401))})
    writeUnclaimedProjectRecord(PROJECT_ID, {claimUrl: CLAIM_URL})
    localStorage.setItem(getAuthTokenStorageKey(PROJECT_ID), JSON.stringify({token: 'sk-live'}))

    const {result} = renderHook(() => useUnclaimedProject())

    await waitFor(() => expect(mockRequest).toHaveBeenCalled())
    expect(result.current).toBeUndefined()
    expect(readUnclaimedProjectRecord(PROJECT_ID)).toEqual({claimUrl: CLAIM_URL})
    expect(localStorage.getItem(getAuthTokenStorageKey(PROJECT_ID))).not.toBeNull()
  })

  it('stays quiet when an unclaimed project has no usable creation time', async () => {
    mockApi({project: () => Promise.resolve({})})

    const {result} = renderHook(() => useUnclaimedProject())

    await waitFor(() => expect(requestsTo(`/projects/${PROJECT_ID}`)).toHaveLength(1))
    expect(result.current).toBeUndefined()
    expect(mockFetch).not.toHaveBeenCalled()
  })

  it.each([
    ['404', {statusCode: 404}],
    ['401 SIO-401-ANF', clientError(401, 'SIO-401-ANF')],
  ])('expires when the lazy project fallback returns %s', async (_, error) => {
    mockApi({project: () => Promise.reject(error)})
    writeUnclaimedProjectRecord(PROJECT_ID, {claimUrl: CLAIM_URL})

    const {result} = renderHook(() => useUnclaimedProject())

    await waitFor(() => expect(result.current).toEqual({status: 'expired'}))
    expect(mockLogout).toHaveBeenCalledOnce()
  })

  it('looks up the authoritative expiry when the lazy project fallback fails transiently', async () => {
    mockApi({project: () => Promise.reject({statusCode: 500})})
    writeUnclaimedProjectRecord(PROJECT_ID, {claimUrl: CLAIM_URL})
    mockFetch.mockResolvedValue(
      lookupResponse(200, {state: 'claimable', expiresAt: '2026-07-26T18:00:00.000Z'}),
    )

    const {result} = renderHook(() => useUnclaimedProject())

    await waitFor(() =>
      expect(result.current).toEqual({
        status: 'unclaimed',
        claimUrl: CLAIM_URL,
        expiresAt: new Date('2026-07-26T18:00:00.000Z'),
        claimLinkSpent: false,
      }),
    )
    expect(mockFetch).toHaveBeenCalledExactlyOnceWith(
      'https://api.sanity.io/v2026-12-01/provision/some-claim-token/lookup',
    )
  })

  it.each([
    ['missing roles', {}],
    ['null roles', {roles: null}],
    ['empty roles', {roles: []}],
  ])('treats %s as unverifiable, not as claimed', async (_, response) => {
    mockApi({usersMe: () => Promise.resolve(response)})
    writeUnclaimedProjectRecord(PROJECT_ID, {claimUrl: CLAIM_URL})

    const {result} = renderHook(() => useUnclaimedProject())

    await waitFor(() => expect(mockRequest).toHaveBeenCalled())
    expect(result.current).toBeUndefined()
    expect(readUnclaimedProjectRecord(PROJECT_ID)).toEqual({claimUrl: CLAIM_URL})
    expect(mockLogout).not.toHaveBeenCalled()
  })

  it.each([429, 500])(
    'stays quiet and keeps the record on a transient role read failure (%i)',
    async (statusCode) => {
      mockApi({usersMe: () => Promise.reject({statusCode})})
      writeUnclaimedProjectRecord(PROJECT_ID, {claimUrl: CLAIM_URL})

      const {result} = renderHook(() => useUnclaimedProject())

      await waitFor(() => expect(mockRequest).toHaveBeenCalled())
      expect(result.current).toBeUndefined()
      expect(readUnclaimedProjectRecord(PROJECT_ID)).toEqual({claimUrl: CLAIM_URL})
    },
  )

  it('never expires on a transient failure, even past the recorded deadline', async () => {
    mockApi({usersMe: () => Promise.reject(new TypeError('network error'))})
    const record = {claimUrl: CLAIM_URL, expiresAt: new Date(Date.now() - 60_000).toISOString()}
    writeUnclaimedProjectRecord(PROJECT_ID, record)
    localStorage.setItem(getAuthTokenStorageKey(PROJECT_ID), JSON.stringify({token: 'sk-live'}))

    const {result} = renderHook(() => useUnclaimedProject())

    await waitFor(() => expect(mockRequest).toHaveBeenCalled())
    expect(result.current).toBeUndefined()
    expect(readUnclaimedProjectRecord(PROJECT_ID)).toEqual(record)
    expect(localStorage.getItem(getAuthTokenStorageKey(PROJECT_ID))).not.toBeNull()
  })

  it('refines the expiry from the lookup and persists the throttle', async () => {
    writeUnclaimedProjectRecord(PROJECT_ID, {claimUrl: CLAIM_URL})
    mockFetch.mockResolvedValue(
      lookupResponse(200, {state: 'claimable', expiresAt: '2026-07-26T18:00:00.000Z'}),
    )

    const {result} = renderHook(() => useUnclaimedProject())

    await waitFor(() =>
      expect(result.current).toEqual({
        status: 'unclaimed',
        claimUrl: CLAIM_URL,
        expiresAt: new Date('2026-07-26T18:00:00.000Z'),
        claimLinkSpent: false,
      }),
    )
    expect(mockFetch).toHaveBeenCalledExactlyOnceWith(
      'https://api.sanity.io/v2026-12-01/provision/some-claim-token/lookup',
    )
    const record = readUnclaimedProjectRecord(PROJECT_ID)
    expect(record?.expiresAt).toBe('2026-07-26T18:00:00.000Z')
    expect(record?.lastLookupAt).toBeDefined()
  })

  it('still refines via the lookup under Strict Mode double-mounting', async () => {
    writeUnclaimedProjectRecord(PROJECT_ID, {claimUrl: CLAIM_URL})
    mockFetch.mockResolvedValue(
      lookupResponse(200, {state: 'claimable', expiresAt: '2026-07-26T18:00:00.000Z'}),
    )

    const {result} = renderHook(() => useUnclaimedProject(), {wrapper: StrictMode})

    await waitFor(() =>
      expect(result.current).toEqual({
        status: 'unclaimed',
        claimUrl: CLAIM_URL,
        expiresAt: new Date('2026-07-26T18:00:00.000Z'),
        claimLinkSpent: false,
      }),
    )
    expect(readUnclaimedProjectRecord(PROJECT_ID)?.lastLookupAt).toBeDefined()
  })

  it('keeps the refined deadline after the claim link is retired without fetching the project', async () => {
    vi.useFakeTimers()
    try {
      const refined = new Date(Date.now() + 3_600_000).toISOString()
      writeUnclaimedProjectRecord(PROJECT_ID, {claimUrl: CLAIM_URL, expiresAt: refined})
      mockFetch.mockResolvedValue(lookupResponse(200, {state: 'expired'}))

      const {result} = renderHook(() => useUnclaimedProject())
      await act(() => vi.advanceTimersByTimeAsync(0))
      expect(result.current).toEqual({
        status: 'unclaimed',
        claimUrl: undefined,
        expiresAt: new Date(refined),
        claimLinkSpent: true,
      })

      act(() => {
        window.dispatchEvent(new Event('focus'))
      })
      await act(() => vi.advanceTimersByTimeAsync(5 * 60_000))
      expect(requestsTo('/users/me')).toHaveLength(2)
      expect(requestsTo(`/projects/${PROJECT_ID}`)).toHaveLength(0)
      expect(result.current).toEqual({
        status: 'unclaimed',
        claimUrl: undefined,
        expiresAt: new Date(refined),
        claimLinkSpent: true,
      })
    } finally {
      vi.useRealTimers()
    }
  })

  it('never calls the lookup with a claim token outside the base64url charset', async () => {
    writeUnclaimedProjectRecord(PROJECT_ID, {
      claimUrl: 'https://www.sanity.io/manage/claim/a$b',
    })

    const {result} = renderHook(() => useUnclaimedProject())

    await waitFor(() => expect(result.current?.status).toBe('unclaimed'))
    expect(mockFetch).not.toHaveBeenCalled()
  })

  it('skips the lookup inside the throttle window', async () => {
    writeUnclaimedProjectRecord(PROJECT_ID, {
      claimUrl: CLAIM_URL,
      lastLookupAt: new Date(Date.now() - 60_000).toISOString(),
    })

    const {result} = renderHook(() => useUnclaimedProject())

    await waitFor(() => expect(result.current?.status).toBe('unclaimed'))
    expect(mockFetch).not.toHaveBeenCalled()
  })

  it('redirects to login when the lookup says the project was claimed', async () => {
    writeUnclaimedProjectRecord(PROJECT_ID, {claimUrl: CLAIM_URL})
    mockFetch.mockResolvedValue(lookupResponse(200, {state: 'claimed'}))

    const {result} = renderHook(() => useUnclaimedProject())

    await waitFor(() => expect(mockLogout).toHaveBeenCalledOnce())
    expect(result.current).toBeUndefined()
    expect(readUnclaimedProjectRecord(PROJECT_ID)).toBeUndefined()
  })

  it('keeps the countdown when the lookup is rate-limited', async () => {
    writeUnclaimedProjectRecord(PROJECT_ID, {claimUrl: CLAIM_URL})
    mockFetch.mockResolvedValue(lookupResponse(429))

    const {result} = renderHook(() => useUnclaimedProject())

    await waitFor(() => expect(mockFetch).toHaveBeenCalled())
    expect(result.current?.status).toBe('unclaimed')
  })

  it.each([
    ['the network fails', () => mockFetch.mockRejectedValue(new TypeError('network unavailable'))],
    ['the service returns 500', () => mockFetch.mockResolvedValue(lookupResponse(500))],
    [
      'the response is not valid JSON',
      () =>
        mockFetch.mockResolvedValue({
          ...lookupResponse(200),
          json: () => Promise.reject(new SyntaxError('invalid JSON')),
        }),
    ],
    [
      'the success body has an unknown state',
      () => mockFetch.mockResolvedValue(lookupResponse(200, {state: 'future-state'})),
    ],
    [
      'claimable has an invalid expiry',
      () =>
        mockFetch.mockResolvedValue(
          lookupResponse(200, {state: 'claimable', expiresAt: 'not-a-date'}),
        ),
    ],
  ])('keeps the countdown and claim link when %s', async (_, arrangeLookup) => {
    writeUnclaimedProjectRecord(PROJECT_ID, {claimUrl: CLAIM_URL})
    arrangeLookup()

    const {result} = renderHook(() => useUnclaimedProject())

    await waitFor(() => expect(mockFetch).toHaveBeenCalled())
    expect(result.current).toMatchObject({
      status: 'unclaimed',
      claimUrl: CLAIM_URL,
      claimLinkSpent: false,
    })
    expect(readUnclaimedProjectRecord(PROJECT_ID)).toMatchObject({claimUrl: CLAIM_URL})
  })

  it('requires a confirmed lookup 404 before retiring an unexpired claim link', async () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2026-07-25T00:00:00.000Z'))
    try {
      writeUnclaimedProjectRecord(PROJECT_ID, {claimUrl: CLAIM_URL})
      mockFetch.mockResolvedValue(lookupResponse(404))

      const {result} = renderHook(() => useUnclaimedProject())
      await act(() => vi.advanceTimersByTimeAsync(0))

      expect(mockFetch).toHaveBeenCalledOnce()
      expect(result.current).toMatchObject({
        status: 'unclaimed',
        claimUrl: CLAIM_URL,
        claimLinkSpent: false,
      })

      await act(() => vi.advanceTimersByTimeAsync(30 * 60_000))
      await act(() => window.dispatchEvent(new Event('focus')))
      await act(() => vi.advanceTimersByTimeAsync(0))

      expect(mockFetch).toHaveBeenCalledTimes(2)
      expect(result.current).toMatchObject({
        status: 'unclaimed',
        claimUrl: undefined,
        claimLinkSpent: true,
      })
      expect(readUnclaimedProjectRecord(PROJECT_ID)).toBeUndefined()
    } finally {
      vi.useRealTimers()
    }
  })

  it('retires the claim link when the lookup says expired, but never the session', async () => {
    writeUnclaimedProjectRecord(PROJECT_ID, {claimUrl: CLAIM_URL})
    localStorage.setItem(getAuthTokenStorageKey(PROJECT_ID), JSON.stringify({token: 'sk-live'}))
    mockFetch.mockResolvedValue(lookupResponse(200, {state: 'expired'}))

    const {result} = renderHook(() => useUnclaimedProject())

    await waitFor(() => {
      expect(result.current?.status).toBe('unclaimed')
      expect(result.current?.status === 'unclaimed' && result.current.claimUrl).toBeUndefined()
    })
    expect(result.current?.status === 'unclaimed' && result.current.claimLinkSpent).toBe(true)
    expect(readUnclaimedProjectRecord(PROJECT_ID)).toBeUndefined()
    expect(localStorage.getItem(getAuthTokenStorageKey(PROJECT_ID))).not.toBeNull()
  })

  it('schedules a follow-up check when focus lands inside the throttle window', async () => {
    vi.useFakeTimers()
    try {
      let roleCall = 0
      mockApi({
        usersMe: () => Promise.resolve(++roleCall === 1 ? UNCLAIMED_USER : CLAIMED_USER),
      })

      const {result} = renderHook(() => useUnclaimedProject())
      await act(() => vi.advanceTimersByTimeAsync(0))
      expect(result.current?.status).toBe('unclaimed')

      act(() => {
        window.dispatchEvent(new Event('focus'))
      })
      expect(requestsTo('/users/me')).toHaveLength(1)

      await act(() => vi.advanceTimersByTimeAsync(5 * 60_000))
      expect(requestsTo('/users/me')).toHaveLength(2)
      expect(result.current).toBeUndefined()
      expect(mockLogout).toHaveBeenCalledOnce()
    } finally {
      vi.useRealTimers()
    }
  })

  it('polls project status after a claim attempt without re-fetching /projects/:id and tears down safely once claimed', async () => {
    vi.useFakeTimers()
    try {
      let roleCall = 0
      mockApi({
        usersMe: () => Promise.resolve(++roleCall <= 2 ? UNCLAIMED_USER : CLAIMED_USER),
      })

      const initialProps: {claimAttemptedAt: number | undefined} = {claimAttemptedAt: undefined}
      const {result, rerender, unmount} = renderHook(
        ({claimAttemptedAt}: {claimAttemptedAt: number | undefined}) =>
          useUnclaimedProject({claimAttemptedAt}),
        {initialProps},
      )
      await act(() => vi.advanceTimersByTimeAsync(0))
      expect(result.current?.status).toBe('unclaimed')
      expect(requestsTo(`/projects/${PROJECT_ID}`)).toHaveLength(1)

      rerender({claimAttemptedAt: Date.now()})
      await act(() => vi.advanceTimersByTimeAsync(0))
      expect(requestsTo('/users/me')).toHaveLength(2)
      expect(requestsTo(`/projects/${PROJECT_ID}`)).toHaveLength(1)

      await act(() => vi.advanceTimersByTimeAsync(10_000))
      expect(requestsTo('/users/me')).toHaveLength(3)
      expect(requestsTo(`/projects/${PROJECT_ID}`)).toHaveLength(1)
      expect(result.current).toBeUndefined()
      expect(mockLogout).toHaveBeenCalledOnce()

      await act(() => vi.advanceTimersByTimeAsync(30_000))
      expect(requestsTo('/users/me')).toHaveLength(3)
      expect(() => unmount()).not.toThrow()
    } finally {
      vi.useRealTimers()
    }
  })

  it('checks immediately on focus during a claim attempt', async () => {
    vi.useFakeTimers()
    try {
      let roleCall = 0
      mockApi({
        usersMe: () => Promise.resolve(++roleCall <= 2 ? UNCLAIMED_USER : CLAIMED_USER),
      })

      const initialProps: {claimAttemptedAt: number | undefined} = {claimAttemptedAt: undefined}
      const {result, rerender} = renderHook(
        ({claimAttemptedAt}: {claimAttemptedAt: number | undefined}) =>
          useUnclaimedProject({claimAttemptedAt}),
        {initialProps},
      )
      await act(() => vi.advanceTimersByTimeAsync(0))

      rerender({claimAttemptedAt: Date.now()})
      await act(() => vi.advanceTimersByTimeAsync(0))
      expect(requestsTo('/users/me')).toHaveLength(2)

      act(() => {
        window.dispatchEvent(new Event('focus'))
      })
      await act(() => vi.advanceTimersByTimeAsync(0))

      expect(requestsTo('/users/me')).toHaveLength(3)
      expect(requestsTo(`/projects/${PROJECT_ID}`)).toHaveLength(1)
      expect(result.current).toBeUndefined()
      expect(mockLogout).toHaveBeenCalledOnce()
    } finally {
      vi.useRealTimers()
    }
  })

  it('resets state when the session stops being the robot', async () => {
    const {result, rerender} = renderHook(() => useUnclaimedProject())
    await waitFor(() => expect(result.current?.status).toBe('unclaimed'))

    mockUseWorkspace.mockReturnValue({currentUser: HUMAN_USER, projectId: PROJECT_ID})
    rerender()

    await waitFor(() => expect(result.current).toBeUndefined())
  })

  it('does not carry mint provenance across a robot to human to robot session change', async () => {
    const {result, rerender} = renderHook(() => useUnclaimedProject())
    await waitFor(() => expect(result.current?.status).toBe('unclaimed'))

    mockUseWorkspace.mockReturnValue({currentUser: HUMAN_USER, projectId: PROJECT_ID})
    rerender()
    await waitFor(() => expect(result.current).toBeUndefined())

    mockApi({usersMe: () => Promise.resolve(CLAIMED_USER)})
    mockUseWorkspace.mockReturnValue({currentUser: ROBOT_USER, projectId: PROJECT_ID})
    rerender()

    await waitFor(() => expect(requestsTo('/users/me')).toHaveLength(2))
    expect(result.current).toBeUndefined()
    expect(mockLogout).not.toHaveBeenCalled()
  })

  it('does not restore stale state after switching away from and back to a project', async () => {
    const {result, rerender} = renderHook(() => useUnclaimedProject())
    await waitFor(() => expect(result.current?.status).toBe('unclaimed'))

    mockApi({usersMe: () => Promise.reject({statusCode: 500})})
    mockUseWorkspace.mockReturnValue({currentUser: ROBOT_USER, projectId: 'other-project'})
    rerender()
    await waitFor(() => expect(requestsTo('/users/me')).toHaveLength(2))
    expect(result.current).toBeUndefined()

    mockApi({usersMe: () => Promise.resolve(CLAIMED_USER)})
    mockUseWorkspace.mockReturnValue({currentUser: ROBOT_USER, projectId: PROJECT_ID})
    rerender()

    await waitFor(() => expect(requestsTo('/users/me')).toHaveLength(3))
    expect(result.current).toBeUndefined()
  })

  it('picks up a claim record stored by a mid-session hash paste', async () => {
    const {result} = renderHook(() => useUnclaimedProject())
    await waitFor(() => expect(result.current?.status).toBe('unclaimed'))
    expect(result.current?.status === 'unclaimed' && result.current.claimUrl).toBeUndefined()

    writeUnclaimedProjectRecord(PROJECT_ID, {claimUrl: CLAIM_URL})
    act(() => {
      window.dispatchEvent(new Event('hashchange'))
    })

    await waitFor(() =>
      expect(result.current?.status === 'unclaimed' && result.current.claimUrl).toBe(CLAIM_URL),
    )
  })
})
