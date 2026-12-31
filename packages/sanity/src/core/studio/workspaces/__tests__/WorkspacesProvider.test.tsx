import {ClientError, createClient} from '@sanity/client'
import {act, render, screen, waitFor} from '@testing-library/react'
import {BehaviorSubject, Subject} from 'rxjs'
import {describe, expect, it, vi} from 'vitest'

import {type Config, type WorkspaceSummary} from '../../../config/types'
import {type AuthState, type AuthStore} from '../../../store/auth/types'
import {registeredListenerErrorHandler} from '../../../util/listenerErrorHandlers'
import type * as RequestErrorChannelModule from '../../requestErrors/createRequestErrorChannel'
import {type RequestErrorChannel} from '../../requestErrors/types'
import {WorkspacesProvider} from '../WorkspacesProvider'

const harness = vi.hoisted(() => ({
  workspaces: [] as WorkspaceSummary[],
  // Set before render so the claim lands in the channel's BehaviorSubject
  // during the useState initializer, before WorkspacesClaimProvider mounts.
  claimProjectId: undefined as string | undefined,
  // The auth store of the client that got the invalid session, when the claim names one.
  claimAuthStore: undefined as AuthStore | undefined,
  channel: undefined as RequestErrorChannel | undefined,
  onRequestFailure: undefined as
    | ((
        result: {type: 'cors'; allowed: boolean; withCredentials: boolean},
        client: {config: () => {projectId?: string; apiHost?: string; dataset?: string}},
      ) => void)
    | undefined,
  corsOnResolved: undefined as (() => void) | undefined,
  corsBasePath: undefined as string | undefined,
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

function workspace(
  projectId: string,
  logout: () => Promise<void>,
  basePath = '',
): WorkspaceSummary {
  return {projectId, basePath, auth: {logout} as AuthStore} as WorkspaceSummary
}

function renderProvider() {
  return render(
    <WorkspacesProvider
      config={{} as Config}
      LoadingComponent={() => <div>loading</div>}
      basePath="/"
    >
      <div>ready</div>
    </WorkspacesProvider>,
  )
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

  it('clears the unauthorized claim after re-authentication so a later expiry logs out again', async () => {
    const initialClient = createClient({
      projectId: 'proja',
      dataset: 'test',
      apiVersion: '2024-08-27',
      useCdn: false,
    })
    const authState$ = new BehaviorSubject<AuthState>({
      authenticated: true,
      client: initialClient,
      currentUser: null,
    })
    const logout = vi.fn(async () => {
      authState$.next({authenticated: false, client: initialClient, currentUser: null})
    })
    const auth = {logout, state: authState$.asObservable()} as AuthStore
    harness.workspaces = [{projectId: 'proja', auth} as WorkspaceSummary]
    harness.claimProjectId = 'proja'

    renderProvider()
    await waitFor(() => expect(logout).toHaveBeenCalledTimes(1))

    // User re-authenticates without a full page reload (e.g. cross-tab login)
    const freshClient = createClient({
      projectId: 'proja',
      dataset: 'test',
      apiVersion: '2024-08-27',
      useCdn: false,
    })
    await act(async () => {
      authState$.next({authenticated: true, client: freshClient, currentUser: null})
    })

    // A second session expiry must trigger forced logout again instead of parking silently
    await act(async () => {
      void harness.channel?.handle(invalidSessionError('proja'), {authStore: auth})
    })

    await waitFor(() => expect(logout).toHaveBeenCalledTimes(2))
  })

  it('keeps the unauthorized claim while logout is still pending', async () => {
    const authState$ = new BehaviorSubject<AuthState>({
      authenticated: true,
      client: createClient({projectId: 'proja', dataset: 'test', apiVersion: '2024-08-27'}),
      currentUser: null,
    })
    let finishLogout: () => void = () => {}
    const logout = vi.fn(() => new Promise<void>((resolve) => (finishLogout = resolve)))
    const auth = {logout, state: authState$.asObservable()} as AuthStore
    harness.workspaces = [{projectId: 'proja', auth} as WorkspaceSummary]
    harness.claimProjectId = 'proja'

    renderProvider()
    await waitFor(() => expect(logout).toHaveBeenCalledTimes(1))

    await act(async () => {
      authState$.next({
        authenticated: true,
        client: createClient({projectId: 'proja', dataset: 'test', apiVersion: '2024-08-27'}),
        currentUser: null,
      })
    })

    await act(async () => {
      void harness.channel?.handle(invalidSessionError('proja'), {authStore: auth})
      await Promise.resolve()
    })
    expect(logout).toHaveBeenCalledTimes(1)

    await act(async () => finishLogout())
  })

  it('clears the unauthorized claim on the first signed-in state after logout settles', async () => {
    const client = createClient({projectId: 'proja', dataset: 'test', apiVersion: '2024-08-27'})
    const authState$ = new BehaviorSubject<AuthState>({
      authenticated: true,
      client,
      currentUser: null,
    })
    const logout = vi.fn(async () => {})
    const auth = {logout, state: authState$.asObservable()} as AuthStore
    harness.workspaces = [{projectId: 'proja', auth} as WorkspaceSummary]
    harness.claimProjectId = 'proja'

    renderProvider()
    await waitFor(() => expect(logout).toHaveBeenCalledTimes(1))

    await act(async () => {
      authState$.next({authenticated: true, client, currentUser: null})
    })

    await act(async () => {
      void harness.channel?.handle(invalidSessionError('proja'), {authStore: auth})
    })

    await waitFor(() => expect(logout).toHaveBeenCalledTimes(2))
  })

  it('clears the unauthorized claim when the session token is replaced in place', async () => {
    const authState$ = new BehaviorSubject<AuthState>({
      authenticated: true,
      client: createClient({
        projectId: 'proja',
        dataset: 'test',
        apiVersion: '2024-08-27',
        useCdn: false,
        token: 'expired-token',
      }),
      currentUser: null,
    })
    const logout = vi.fn(async () => {})
    const auth = {logout, state: authState$.asObservable()} as AuthStore
    harness.workspaces = [{projectId: 'proja', auth} as WorkspaceSummary]
    harness.claimProjectId = 'proja'

    renderProvider()
    await waitFor(() => expect(logout).toHaveBeenCalledTimes(1))

    await act(async () => {
      authState$.next({
        authenticated: true,
        client: createClient({
          projectId: 'proja',
          dataset: 'test',
          apiVersion: '2024-08-27',
          useCdn: false,
          token: 'refreshed-token',
        }),
        currentUser: null,
      })
    })

    await act(async () => {
      void harness.channel?.handle(invalidSessionError('proja'), {authStore: auth})
    })

    await waitFor(() => expect(logout).toHaveBeenCalledTimes(2))
  })

  it('clears the unauthorized claim when re-authentication happens during a CORS takeover', async () => {
    const initialClient = createClient({
      projectId: 'proja',
      dataset: 'test',
      apiVersion: '2024-08-27',
      useCdn: false,
    })
    const authState$ = new BehaviorSubject<AuthState>({
      authenticated: true,
      client: initialClient,
      currentUser: null,
    })
    const logout = vi.fn(async () => {
      authState$.next({authenticated: false, client: initialClient, currentUser: null})
    })
    const auth = {logout, state: authState$.asObservable()} as AuthStore
    harness.workspaces = [{projectId: 'proja', basePath: '', auth} as WorkspaceSummary]
    harness.claimProjectId = 'proja'

    renderProvider()
    await waitFor(() => expect(logout).toHaveBeenCalledTimes(1))

    // CORS takeover unmounts WorkspacesClaimProvider while WorkspacesProvider stays mounted
    await act(async () => {
      harness.onRequestFailure?.(
        {type: 'cors', allowed: false, withCredentials: false},
        {config: () => ({projectId: 'proja', dataset: 'test'})},
      )
    })
    expect(screen.getByText('cors')).toBeInTheDocument()

    // User re-authenticates while the CORS screen is up
    const freshClient = createClient({
      projectId: 'proja',
      dataset: 'test',
      apiVersion: '2024-08-27',
      useCdn: false,
    })
    await act(async () => {
      authState$.next({authenticated: true, client: freshClient, currentUser: null})
    })

    // CORS resolves and WorkspacesClaimProvider remounts
    await act(async () => {
      harness.corsOnResolved?.()
    })
    expect(screen.getByText('ready')).toBeInTheDocument()

    // A later session expiry must still trigger forced logout
    await act(async () => {
      void harness.channel?.handle(invalidSessionError('proja'), {authStore: auth})
    })

    await waitFor(() => expect(logout).toHaveBeenCalledTimes(2))
  })

  it('clears the unauthorized claim when a non-replaying auth state emits signed-in after logout settles', async () => {
    const client = createClient({
      projectId: 'proja',
      dataset: 'test',
      apiVersion: '2024-08-27',
      useCdn: false,
    })
    const authState$ = new Subject<AuthState>()
    const logout = vi.fn(async () => {})
    const auth = {logout, state: authState$.asObservable()} as AuthStore
    harness.workspaces = [{projectId: 'proja', basePath: '', auth} as WorkspaceSummary]
    harness.claimProjectId = 'proja'

    renderProvider()
    await waitFor(() => expect(logout).toHaveBeenCalledTimes(1))

    await act(async () => {
      authState$.next({authenticated: true, client, currentUser: null})
    })

    await act(async () => {
      void harness.channel?.handle(invalidSessionError('proja'), {authStore: auth})
    })

    await waitFor(() => expect(logout).toHaveBeenCalledTimes(2))
  })

  it('clears the unauthorized claim when re-authentication arrives right after logout resolves', async () => {
    const client = createClient({
      projectId: 'proja',
      dataset: 'test',
      apiVersion: '2024-08-27',
      useCdn: false,
    })
    const authState$ = new BehaviorSubject<AuthState>({
      authenticated: true,
      client,
      currentUser: null,
    })
    const logout = vi.fn(() => {
      const done = Promise.resolve()
      // Emits the refreshed session right after logout settles, before a follow-up React effect runs
      queueMicrotask(() => {
        queueMicrotask(() => {
          authState$.next({authenticated: true, client, currentUser: null})
        })
      })
      return done
    })
    const auth = {logout, state: authState$.asObservable()} as AuthStore
    harness.workspaces = [{projectId: 'proja', basePath: '', auth} as WorkspaceSummary]
    harness.claimProjectId = 'proja'

    renderProvider()
    await waitFor(() => expect(logout).toHaveBeenCalledTimes(1))

    await act(async () => {
      void harness.channel?.handle(invalidSessionError('proja'), {authStore: auth})
    })

    await waitFor(() => expect(logout).toHaveBeenCalledTimes(2))
  })
})

describe('WorkspacesProvider CORS takeover', () => {
  it('tells the CORS screen the path the studio is served under', async () => {
    const logout = () => Promise.resolve()
    harness.claimProjectId = undefined
    harness.workspaces = [
      workspace('proja', logout, '/studio/production'),
      workspace('proja', logout, '/studio/staging'),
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
