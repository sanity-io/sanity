import {of} from 'rxjs'
import {beforeEach, describe, expect, it, vi} from 'vitest'

import {createMockSanityClientAsClient} from '../../../../test/mocks/mockSanityClient'
import {definePlugin} from '../../config/definePlugin'
import {prepareConfig} from '../../config/prepareConfig'
import {type WorkspaceOptions} from '../../config/types'
import {createMockAuthStore} from '../../store/auth/mock/createMockAuthStore'
import {type AuthStore} from '../../store/auth/types'
import {preloadNavbarData} from '../preloadNavbarData'

const requestCallback = vi.fn()
let client: ReturnType<typeof createMockSanityClientAsClient>

beforeEach(() => {
  client = createMockSanityClientAsClient({requestCallback})
})

function prepareWorkspace(overrides: Partial<WorkspaceOptions> = {}) {
  const [workspace] = prepareConfig({
    name: 'test',
    // The feature request is cached per project for the lifetime of the module
    projectId: `project-${Math.random().toString(36).slice(2)}`,
    dataset: 'test',
    plugins: [definePlugin({name: 'test-plugin'})()],
    auth: createMockAuthStore({client, currentUser: null}),
    ...overrides,
  }).workspaces
  return workspace
}

function requestedUrls() {
  return requestCallback.mock.calls.map(([request]) => request.url)
}

describe('preloadNavbarData', () => {
  it('sends the feature check for a signed-in user', () => {
    preloadNavbarData(prepareWorkspace())

    expect(requestedUrls()).toEqual(['/features'])
  })

  it('sends the request once, so the providers read the cached answer', () => {
    const workspace = prepareWorkspace()

    preloadNavbarData(workspace)
    preloadNavbarData(workspace)

    expect(requestedUrls()).toEqual(['/features'])
  })

  it('sends nothing while the user is not signed in', () => {
    const auth: AuthStore = {state: of({authenticated: false, client, currentUser: null})}

    preloadNavbarData(prepareWorkspace({auth}))

    expect(requestCallback).not.toHaveBeenCalled()
  })
})
