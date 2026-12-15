import {ClientError, createClient} from '@sanity/client'
import {act, render, screen, waitFor} from '@testing-library/react'
import {Activity} from 'react'
import {BehaviorSubject} from 'rxjs'
import {describe, expect, it, vi} from 'vitest'

import {type Config, type WorkspaceSummary} from '../../../config/types'
import {type AuthState, type AuthStore} from '../../../store/auth/types'
import {registeredListenerErrorHandler} from '../../../util/listenerErrorHandlers'
import type * as RequestErrorChannelModule from '../../requestErrors/createRequestErrorChannel'
import {WorkspacesProvider} from '../WorkspacesProvider'

const harness = vi.hoisted(() => ({
  workspaces: [] as WorkspaceSummary[],
  // Set before render so the claim lands in the channel's BehaviorSubject
  // during the useState initializer, before WorkspacesClaimProvider mounts.
  claimProjectId: undefined as string | undefined,
  // The auth store of the client that got the invalid session, when the claim names one.
  claimAuthStore: undefined as AuthStore | undefined,
  onRequestFailure: undefined as
    | ((
        result: {type: 'cors'; allowed: boolean; withCredentials: boolean},
        client: {config: () => {projectId?: string; apiHost?: string; dataset?: string}},
      ) => void)
    | undefined,
  corsOnResolved: undefined as (() => void) | undefined,
  corsBasePath: undefined as string | undefined,
  // The channel the provider under test created, so a test can report a later invalid session.
  channel: undefined as
    | ReturnType<typeof RequestErrorChannelModule.createRequestErrorChannel>
    | undefined,
}))

vi.mock('../../../config/prepareConfig', () => ({
  prepareConfig: (
    _config: unknown,
    options?: {
      requestFailureDiagnostics?: {
        onRequestFailure: NonNullable<(typeof harness)['onRequestFailure']>
      }
    },
  ) => {
    harness.onRequestFailure = options?.requestFailureDiagnostics?.onRequestFailure
    return {workspaces: harness.workspaces}
  },
}))

vi.mock('../CorsOriginErrorView', () => ({
  CorsOriginErrorView: (props: {onResolved: () => void; basePath: string}) => {
    harness.corsOnResolved = props.onResolved
    harness.corsBasePath = props.basePath
    return <div>cors</div>
  },
}))

vi.mock('../../requestErrors/createRequestErrorChannel', async (importOriginal) => {
  const actual = (await importOriginal()) as typeof RequestErrorChannelModule
  return {
    ...actual,
    createRequestErrorChannel: () => {
      const channel = actual.createRequestErrorChannel()
      harness.channel = channel
      const projectId = harness.claimProjectId
      if (projectId) {
        // `handle` claims synchronously before its first await, so the
        // unauthorized claim is already current when the provider mounts.
        const authStore = harness.claimAuthStore
        void channel.handle(invalidSessionError(projectId), authStore ? {authStore} : undefined)
      }
      return channel
    },
  }
})

function invalidSessionError(projectId: string): ClientError {
  return new ClientError({
    statusCode: 401,
    headers: {},
    body: {error: 'Unauthorized', errorCode: 'SIO-401-ANF'},
    url: `https://${projectId}.api.sanity.io/v2021-06-07/users/me`,
    method: 'GET',
  } as never)
}

const client = createClient({projectId: 'proja', dataset: 'test', apiVersion: '2025-01-01'})

function authState(authenticated: boolean): AuthState {
  return {authenticated, currentUser: null, client}
}

function workspace(
  projectId: string,
  logout: () => Promise<void>,
  {
    basePath = '',
    state = new BehaviorSubject(authState(true)),
  }: {basePath?: string; state?: BehaviorSubject<AuthState>} = {},
): WorkspaceSummary {
  return {projectId, basePath, auth: {logout, state} as AuthStore} as WorkspaceSummary
}

/** Reports another invalid session to the provider's channel, as a later expiry would. */
function expireSessionAgain(projectId: string) {
  act(() => {
    void harness.channel?.handle(invalidSessionError(projectId))
  })
}

/** Waits for the forced logout to finish. */
async function flush() {
  await act(async () => {
    await new Promise((resolve) => setTimeout(resolve, 0))
  })
}

function provider() {
  return (
    <WorkspacesProvider
      config={{} as Config}
      LoadingComponent={() => <div>loading</div>}
      basePath="/"
    >
      <div>ready</div>
    </WorkspacesProvider>
  )
}

function renderProvider() {
  return render(provider())
}

describe('WorkspacesProvider forced logout', () => {
  it('logs out the matching workspace once when the unauthorized claim arrives before the claim provider mounts', async () => {
    const matchingLogout = vi.fn(() => Promise.resolve())
    const otherLogout = vi.fn(() => Promise.resolve())
    harness.workspaces = [workspace('otherproj', otherLogout), workspace('proja', matchingLogout)]
    harness.claimProjectId = 'proja'

    const view = renderProvider()

    await waitFor(() => expect(matchingLogout).toHaveBeenCalledTimes(1))
    expect(otherLogout).not.toHaveBeenCalled()
    expect(screen.getByText('ready')).toBeInTheDocument()

    // A new workspace-list identity must not fire logout again. The effect
    // depends only on the claim; the list is read through useEffectEvent.
    // `rerender` flushes the commit, so a second logout would already have run.
    harness.workspaces = harness.workspaces.map((ws) => ({...ws}))
    view.rerender(
      <WorkspacesProvider
        config={{name: 'rerender'} as Config}
        LoadingComponent={() => <div>loading</div>}
        basePath="/"
      >
        <div>ready</div>
      </WorkspacesProvider>,
    )
    expect(matchingLogout).toHaveBeenCalledTimes(1)
  })

  it('logs out the auth store named on the claim, not the first workspace of the project', async () => {
    // An OAuth workspace keeps its own session next to the legacy workspaces of the same project.
    const legacyLogout = vi.fn(() => Promise.resolve())
    const oauthLogout = vi.fn(() => Promise.resolve())
    const oauthWorkspace = workspace('proja', oauthLogout)
    harness.workspaces = [workspace('proja', legacyLogout), oauthWorkspace]
    harness.claimProjectId = 'proja'
    harness.claimAuthStore = oauthWorkspace.auth

    renderProvider()

    await waitFor(() => expect(oauthLogout).toHaveBeenCalledTimes(1))
    expect(legacyLogout).not.toHaveBeenCalled()
    harness.claimAuthStore = undefined
  })

  it('tells the auth store why it logs the user out', async () => {
    const logout = vi.fn((_options?: {reason?: string}) => Promise.resolve())
    harness.workspaces = [workspace('proja', logout)]
    harness.claimProjectId = 'proja'

    renderProvider()

    // The claim's error is `SIO-401-ANF`, a session the API does not know.
    await waitFor(() => expect(logout).toHaveBeenCalledWith({reason: 'session-not-found'}))
  })

  it('does not log out again when a CORS takeover unmounts and remounts the claim provider', async () => {
    const logout = vi.fn(() => Promise.resolve())
    harness.workspaces = [workspace('proja', logout)]
    harness.claimProjectId = 'proja'

    renderProvider()
    await waitFor(() => expect(logout).toHaveBeenCalledTimes(1))

    await act(async () => {
      harness.onRequestFailure?.(
        {type: 'cors', allowed: false, withCredentials: false},
        {config: () => ({projectId: 'proja', dataset: 'test'})},
      )
    })
    expect(screen.getByText('cors')).toBeInTheDocument()

    await act(async () => {
      harness.corsOnResolved?.()
    })
    expect(screen.getByText('ready')).toBeInTheDocument()
    expect(logout).toHaveBeenCalledTimes(1)
  })
})

describe('WorkspacesProvider after a forced logout', () => {
  it('clears the claim once the store signs in again, so a later expiry logs out again', async () => {
    const state = new BehaviorSubject(authState(true))
    const logout = vi.fn(async () => state.next(authState(false)))
    harness.workspaces = [workspace('proja', logout, {state})]
    harness.claimProjectId = 'proja'

    renderProvider()
    await waitFor(() => expect(logout).toHaveBeenCalledTimes(1))
    await flush()

    // The user signs in again without a page reload, for example in another tab.
    act(() => state.next(authState(true)))
    expireSessionAgain('proja')

    await waitFor(() => expect(logout).toHaveBeenCalledTimes(2))
  })

  it('clears the claim when the store signs in with a new credential without signing out first', async () => {
    // A studio inside the dashboard: its logout asks the dashboard for a new token, so the store
    // goes from the rejected token straight to the new one.
    const state = new BehaviorSubject(authState(true))
    const logout = vi.fn(() => Promise.resolve())
    harness.workspaces = [workspace('proja', logout, {state})]
    harness.claimProjectId = 'proja'

    renderProvider()
    await waitFor(() => expect(logout).toHaveBeenCalledTimes(1))
    await flush()

    act(() => state.next(authState(true)))
    expireSessionAgain('proja')

    await waitFor(() => expect(logout).toHaveBeenCalledTimes(2))
  })

  it('keeps the claim while the store has not signed in since the logout finished', async () => {
    const state = new BehaviorSubject(authState(true))
    // States the store emits while the logout runs still belong to the session that ended.
    const logout = vi.fn(async () => {
      state.next(authState(true))
      state.next(authState(false))
    })
    harness.workspaces = [workspace('proja', logout, {state})]
    harness.claimProjectId = 'proja'

    renderProvider()
    await waitFor(() => expect(logout).toHaveBeenCalledTimes(1))
    await flush()

    act(() => state.next(authState(false)))
    expireSessionAgain('proja')
    await flush()

    expect(logout).toHaveBeenCalledTimes(1)
  })

  it('clears the claim when the store signs in again while the CORS error screen is shown', async () => {
    const state = new BehaviorSubject(authState(true))
    const logout = vi.fn(async () => state.next(authState(false)))
    harness.workspaces = [workspace('proja', logout, {state})]
    harness.claimProjectId = 'proja'

    renderProvider()
    await waitFor(() => expect(logout).toHaveBeenCalledTimes(1))
    await flush()

    await act(async () => {
      harness.onRequestFailure?.(
        {type: 'cors', allowed: false, withCredentials: false},
        {config: () => ({projectId: 'proja', dataset: 'test'})},
      )
    })
    expect(screen.getByText('cors')).toBeInTheDocument()
    act(() => state.next(authState(true)))
    await act(async () => {
      harness.corsOnResolved?.()
    })
    expect(logout).toHaveBeenCalledTimes(1)

    expireSessionAgain('proja')
    await waitFor(() => expect(logout).toHaveBeenCalledTimes(2))
  })

  it('keeps watching the store after a hidden Activity runs the effects again', async () => {
    const state = new BehaviorSubject(authState(true))
    const logout = vi.fn(async () => state.next(authState(false)))
    harness.workspaces = [workspace('proja', logout, {state})]
    harness.claimProjectId = 'proja'

    const view = render(<Activity mode="visible">{provider()}</Activity>)
    await waitFor(() => expect(logout).toHaveBeenCalledTimes(1))
    await flush()

    // Hiding runs every effect cleanup, and showing again runs the effects again.
    view.rerender(<Activity mode="hidden">{provider()}</Activity>)
    view.rerender(<Activity mode="visible">{provider()}</Activity>)
    await flush()

    act(() => state.next(authState(true)))
    expireSessionAgain('proja')

    await waitFor(() => expect(logout).toHaveBeenCalledTimes(2))
  })

  it('stops watching the store when it unmounts', async () => {
    const state = new BehaviorSubject(authState(true))
    const logout = vi.fn(async () => state.next(authState(false)))
    harness.workspaces = [workspace('proja', logout, {state})]
    harness.claimProjectId = 'proja'

    const view = renderProvider()
    await waitFor(() => expect(logout).toHaveBeenCalledTimes(1))
    await flush()

    view.unmount()
    expect(state.observed).toBe(false)
  })
})

describe('WorkspacesProvider CORS takeover', () => {
  it('tells the CORS screen the path the studio is served under', async () => {
    const logout = () => Promise.resolve()
    harness.claimProjectId = undefined
    harness.workspaces = [
      workspace('proja', logout, {basePath: '/studio/production'}),
      workspace('proja', logout, {basePath: '/studio/staging'}),
    ]

    renderProvider()
    await act(async () => {
      harness.onRequestFailure?.(
        {type: 'cors', allowed: false, withCredentials: false},
        {config: () => ({projectId: 'proja', dataset: 'test'})},
      )
    })

    expect(screen.getByText('cors')).toBeInTheDocument()
    expect(harness.corsBasePath).toBe('/studio')
  })
})

describe('WorkspacesProvider listener error handler', () => {
  it('registers its request error channel until it unmounts', async () => {
    harness.claimProjectId = undefined
    harness.workspaces = [workspace('listenproj', () => Promise.resolve())]
    expect(registeredListenerErrorHandler()).toBeUndefined()

    const view = renderProvider()
    await screen.findByText('ready')
    expect(registeredListenerErrorHandler()).toBeDefined()

    view.unmount()
    expect(registeredListenerErrorHandler()).toBeUndefined()
  })
})
