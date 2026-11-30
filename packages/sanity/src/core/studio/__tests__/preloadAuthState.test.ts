import {type ClientConfig, createClient, type SanityClient} from '@sanity/client'
import {defer, firstValueFrom, of} from 'rxjs'
import {describe, expect, it, vi} from 'vitest'

import {prepareConfig} from '../../config/prepareConfig'
import {type WorkspaceOptions} from '../../config/types'
import {preloadAuthState} from '../preloadAuthState'

const CURRENT_USER = {id: 'user-id', name: 'User', email: 'user@example.com', role: '', roles: []}

function setup(workspaces: Partial<WorkspaceOptions>[]) {
  const requests: string[] = []
  const unstable_clientFactory = (config: ClientConfig) =>
    ({
      config: () => config,
      request: ({url}: {url: string}) => {
        requests.push(`${config.projectId}${url}`)
        return Promise.resolve(url === '/users/me' ? CURRENT_USER : {})
      },
    }) as unknown as SanityClient

  const prepared = prepareConfig(
    workspaces.map((workspace, index) => ({
      name: `workspace-${index}`,
      basePath: `/${index}`,
      // The auth store is memoized per project for the lifetime of the module
      projectId: `p${Math.random().toString(36).slice(2)}`,
      dataset: 'test',
      unstable_clientFactory,
      ...workspace,
    })),
  ).workspaces

  const userRequests = () => requests.filter((url) => url.endsWith('/users/me'))
  return {workspaces: prepared, userRequests}
}

describe('preloadAuthState', () => {
  it('starts the current user request of the workspace the pathname matches', async () => {
    const {workspaces, userRequests} = setup([{}, {}])

    preloadAuthState(workspaces, '/1/structure')

    await vi.waitFor(() => expect(userRequests()).toEqual([`${workspaces[1].projectId}/users/me`]))
  })

  it('lets the auth boundary read the answer instead of sending its own request', async () => {
    const {workspaces, userRequests} = setup([{}])

    preloadAuthState(workspaces, '/0')
    const state = await firstValueFrom(workspaces[0].auth.state)

    expect(state.currentUser?.id).toBe(CURRENT_USER.id)
    expect(userRequests()).toHaveLength(1)
  })

  it('probes the workspace the matcher redirects to', async () => {
    const {workspaces, userRequests} = setup([{}, {}])

    preloadAuthState(workspaces, '/')

    await vi.waitFor(() => expect(userRequests()).toEqual([`${workspaces[0].projectId}/users/me`]))
  })

  it('sends nothing when no workspace matches', async () => {
    const {workspaces, userRequests} = setup([{}, {}])

    expect(preloadAuthState(workspaces, '/unknown')).toBeUndefined()
    await Promise.resolve()

    expect(userRequests()).toEqual([])
  })

  it('sends nothing when matching depends on the auth state of a workspace', () => {
    const {workspaces} = setup([{hidden: ({currentUser}) => !currentUser}, {}])

    expect(preloadAuthState(workspaces, '/')).toBeUndefined()
  })

  it('does not subscribe to an auth store the studio did not create', () => {
    const subscribed = vi.fn()
    const client = createClient({projectId: 'custom', dataset: 'test', useCdn: false})
    const state = defer(() => {
      subscribed()
      return of({authenticated: false, client, currentUser: null})
    })
    const {workspaces} = setup([{auth: {state}}])

    expect(preloadAuthState(workspaces, '/0')).toBeUndefined()
    expect(subscribed).not.toHaveBeenCalled()
  })
})
