import {getOAuthActorState, type OAuthActorState} from '@sanity/sdk'
import {ResourceProvider} from '@sanity/sdk-react'
import {act, renderHook} from '@testing-library/react'
import {type ReactNode} from 'react'
import {EMPTY} from 'rxjs'
import {afterEach, describe, expect, test, vi} from 'vitest'

import {getOwnOAuthActor} from '../useEventActors'
import {useOAuthActors} from '../useOAuthActors'

vi.mock('@sanity/sdk', async (importOriginal) => ({
  ...(await importOriginal()),
  getOAuthActorState: vi.fn(),
}))

const CONTENT_AGENT = 'urn:io.sanity:oauth-client:oc-content-agent'
const DELETED_APP = 'urn:io.sanity:oauth-client:oc-deleted'
const OTHER_STUDIO = 'urn:io.sanity:oauth-client:oc-other-studio'
const MISCASED_KIND = 'urn:io.sanity:oauth-client:oc-miscased-kind'
const WITHOUT_KIND = 'urn:io.sanity:oauth-client:oc-without-kind'

const PENDING: OAuthActorState = {status: 'pending', data: undefined, error: undefined}

const settledWith = (displayName: string | null): OAuthActorState => ({
  status: 'success',
  data: displayName === null ? null : {id: CONTENT_AGENT, type: 'oauth-client', displayName},
  error: undefined,
})

const settledWithKind = (actorId: string, kind: string): OAuthActorState => {
  const actor = {id: actorId, type: 'oauth-client', displayName: 'Marketing Studio', kind}
  return {status: 'success', data: actor, error: undefined}
}

function Wrapper({children}: {children: ReactNode}) {
  return (
    <ResourceProvider projectId="test" dataset="test" fallback={null}>
      {children}
    </ResourceProvider>
  )
}

function controllableSources(initialStates: Record<string, OAuthActorState>) {
  const states = new Map(Object.entries(initialStates))
  const listeners = new Set<() => void>()
  vi.mocked(getOAuthActorState).mockImplementation((_instance, actorId) => ({
    subscribe: (onChange?: () => void) => {
      const listener = () => onChange?.()
      listeners.add(listener)
      return () => {
        listeners.delete(listener)
      }
    },
    getCurrent: () => states.get(actorId) ?? PENDING,
    observable: EMPTY,
  }))
  return {
    settle(actorId: string, state: OAuthActorState) {
      states.set(actorId, state)
      listeners.forEach((listener) => listener())
    },
  }
}

afterEach(() => {
  vi.mocked(getOAuthActorState).mockReset()
})

describe('useOAuthActors', () => {
  test('reports an app the API cannot name, or a failed lookup, as unknown', () => {
    controllableSources({
      [DELETED_APP]: settledWith(null),
      [CONTENT_AGENT]: {status: 'error', data: undefined, error: new Error('Network')},
    })
    const {result} = renderHook(() => useOAuthActors([DELETED_APP, CONTENT_AGENT]), {
      wrapper: Wrapper,
    })

    expect(result.current).toEqual([
      {actorId: DELETED_APP, status: 'unknown'},
      {actorId: CONTENT_AGENT, status: 'unknown'},
    ])
  })

  test('keeps the same result when the SDK hands out a new state with the same name', () => {
    const sources = controllableSources({[CONTENT_AGENT]: settledWith('Content Agent')})
    const {result} = renderHook(() => useOAuthActors([CONTENT_AGENT]), {wrapper: Wrapper})
    const first = result.current

    act(() => sources.settle(CONTENT_AGENT, settledWith('Content Agent')))

    expect(result.current).toBe(first)
  })

  test('reports only a client whose kind is exactly studio as studio', () => {
    controllableSources({
      [OTHER_STUDIO]: settledWithKind(OTHER_STUDIO, 'studio'),
      [CONTENT_AGENT]: settledWithKind(CONTENT_AGENT, 'application'),
      [MISCASED_KIND]: settledWithKind(MISCASED_KIND, 'Studio'),
      [WITHOUT_KIND]: settledWith('Content Agent'),
    })
    const {result} = renderHook(
      () => useOAuthActors([OTHER_STUDIO, CONTENT_AGENT, MISCASED_KIND, WITHOUT_KIND]),
      {wrapper: Wrapper},
    )

    expect(result.current).toEqual([
      {actorId: OTHER_STUDIO, status: 'studio'},
      {actorId: CONTENT_AGENT, status: 'resolved', displayName: 'Marketing Studio'},
      {actorId: MISCASED_KIND, status: 'resolved', displayName: 'Marketing Studio'},
      {actorId: WITHOUT_KIND, status: 'resolved', displayName: 'Content Agent'},
    ])
  })

  test('keeps a Studio pending until its lookup settles', () => {
    const sources = controllableSources({})
    const {result} = renderHook(() => useOAuthActors([OTHER_STUDIO]), {wrapper: Wrapper})

    expect(result.current).toEqual([{actorId: OTHER_STUDIO, status: 'pending'}])

    act(() => sources.settle(OTHER_STUDIO, settledWithKind(OTHER_STUDIO, 'studio')))

    expect(result.current).toEqual([{actorId: OTHER_STUDIO, status: 'studio'}])
  })

  test('keeps the same result when the SDK hands out a new state for the same Studio', () => {
    const sources = controllableSources({[OTHER_STUDIO]: settledWithKind(OTHER_STUDIO, 'studio')})
    const {result} = renderHook(() => useOAuthActors([OTHER_STUDIO]), {wrapper: Wrapper})
    const first = result.current

    act(() => sources.settle(OTHER_STUDIO, settledWithKind(OTHER_STUDIO, 'studio')))

    expect(result.current).toBe(first)
  })
})

describe('getOwnOAuthActor', () => {
  test("names the workspace's own OAuth client, which edits never count as made through an app", () => {
    expect(getOwnOAuthActor({experimental_oauth: {clientId: 'oc-studio'}})).toBe(
      'urn:io.sanity:oauth-client:oc-studio',
    )
    expect(getOwnOAuthActor({loginMethod: 'cookie'})).toBeUndefined()
    expect(getOwnOAuthActor(undefined)).toBeUndefined()
  })
})
