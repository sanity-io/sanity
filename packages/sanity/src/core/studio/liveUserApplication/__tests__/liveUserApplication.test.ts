import {type SanityClient} from '@sanity/client'
import {of} from 'rxjs'
import {afterEach, beforeEach, describe, expect, it, vi} from 'vitest'

import {stubMessageBusHost} from '../../../../../test/testUtils/stubMessageBusHost'
import {type WorkspaceSummary} from '../../../config/types'
import {type UserApplication, type UserApplicationCache} from '../../../store/userApplications'
import {findUserApplication} from '../liveUserApplication'

// Mock window.location with origin and pathname
const mockWindowLocation = (origin: string | undefined, pathname: string = '/') => {
  if (origin === undefined) {
    // Simulate server-side rendering
    vi.stubGlobal('window', undefined)
  } else {
    vi.stubGlobal('window', {
      location: {origin, pathname},
    })
  }
}

// Create a mock client for testing
const createMockClient = (projectId: string) => {
  const client = {
    withConfig: vi.fn().mockReturnThis(),
    request: vi.fn(),
    config: vi.fn().mockReturnValue({projectId}),
  }
  return client as unknown as SanityClient
}

type StudioAddress = Pick<UserApplication, 'id'> &
  Partial<Pick<UserApplication, 'slug' | 'externalUrl' | 'isLegacy'>>

const toUserApplication = (app: StudioAddress, projectId: string): UserApplication => ({
  type: 'studio',
  organizationId: 'org-1',
  slug: null,
  externalUrl: null,
  isLegacy: true,
  projectId,
  ...app,
})

const createMockCache = (appsByProject?: Record<string, StudioAddress[]>): UserApplicationCache => {
  return {
    get: vi.fn((client: SanityClient) => {
      const projectId = client.config().projectId ?? ''
      return Promise.resolve(
        (appsByProject?.[projectId] || []).map((app) => toUserApplication(app, projectId)),
      )
    }),
  }
}

// Mock workspace factory
const createWorkspaces = (
  projects: Array<{projectId: string; authenticated?: boolean; apiHost?: string}>,
): WorkspaceSummary[] => {
  return projects.map((p) => ({
    projectId: p.projectId,
    apiHost: p.apiHost,
    auth: {
      state: of({
        authenticated: p.authenticated !== false,
        client: createMockClient(p.projectId),
      }),
    },
  })) as unknown as WorkspaceSummary[]
}

// Helper to create workspaces from just project IDs (for simpler tests)
const createWorkspacesFromIds = (projectIds: string[]): WorkspaceSummary[] => {
  return createWorkspaces(projectIds.map((projectId) => ({projectId})))
}

describe('findUserApplication', () => {
  beforeEach(() => {
    vi.resetAllMocks()
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  describe('when window is not available (SSR)', () => {
    it('returns undefined when window is undefined', async () => {
      mockWindowLocation(undefined)

      const cache = createMockCache()
      const result = await findUserApplication(cache, createWorkspacesFromIds(['proj1']))

      expect(result).toBeUndefined()
      expect(cache.get).not.toHaveBeenCalled()
    })
  })

  describe('internal URLs in production', () => {
    it('matches internal URL when origin matches sanity.studio domain', async () => {
      mockWindowLocation('https://my-studio.sanity.studio')

      const cache = createMockCache({
        proj1: [{id: 'app-123', slug: 'my-studio'}],
      })

      const result = await findUserApplication(cache, createWorkspacesFromIds(['proj1']))

      expect(result?.id).toBe('app-123')
    })

    it('matches a studio that is not legacy by its address', async () => {
      mockWindowLocation('https://my-studio.sanity.studio')

      const cache = createMockCache({
        proj1: [{id: 'app-registry', slug: 'my-studio', isLegacy: false}],
      })

      const result = await findUserApplication(cache, createWorkspacesFromIds(['proj1']))

      expect(result?.id).toBe('app-registry')
    })

    it('does not match internal URL when origin differs', async () => {
      mockWindowLocation('https://other-studio.sanity.studio')

      const cache = createMockCache({
        proj1: [{id: 'app-123', slug: 'my-studio'}],
      })

      const result = await findUserApplication(cache, createWorkspacesFromIds(['proj1']))

      expect(result).toBeUndefined()
    })
  })

  describe('internal URLs in staging', () => {
    it('matches internal URL when origin matches studio.sanity.work domain', async () => {
      mockWindowLocation('https://my-studio.studio.sanity.work')

      const cache = createMockCache({
        proj1: [{id: 'app-456', slug: 'my-studio'}],
      })

      const result = await findUserApplication(
        cache,
        createWorkspaces([{projectId: 'proj1', apiHost: 'https://api.sanity.work'}]),
      )

      expect(result?.id).toBe('app-456')
    })

    it('does not match production domain when workspace has staging apiHost', async () => {
      // Window is at production URL
      mockWindowLocation('https://my-studio.sanity.studio')

      const cache = createMockCache({
        proj1: [{id: 'app-456', slug: 'my-studio'}],
      })

      // Workspace has staging apiHost, so app URL will be studio.sanity.work
      const result = await findUserApplication(
        cache,
        createWorkspaces([{projectId: 'proj1', apiHost: 'https://api.sanity.work'}]),
      )

      // Won't match because staging URL != production URL
      expect(result).toBeUndefined()
    })

    it('does not match staging domain when workspace has production apiHost', async () => {
      // Window is at staging URL
      mockWindowLocation('https://my-studio.studio.sanity.work')

      const cache = createMockCache({
        proj1: [{id: 'app-456', slug: 'my-studio'}],
      })

      // Workspace has no apiHost (defaults to production)
      const result = await findUserApplication(cache, createWorkspacesFromIds(['proj1']))

      // Won't match because production URL != staging URL
      expect(result).toBeUndefined()
    })
  })

  describe('external URLs', () => {
    it('matches external URL with exact origin', async () => {
      mockWindowLocation('https://cms.co', '/')

      const cache = createMockCache({
        proj1: [{id: 'app-external', externalUrl: 'https://cms.co'}],
      })

      const result = await findUserApplication(cache, createWorkspacesFromIds(['proj1']))

      expect(result?.id).toBe('app-external')
    })

    it('matches external URL when user is at a subpath of the app', async () => {
      mockWindowLocation('https://cms.co', '/ui/documents')

      const cache = createMockCache({
        proj1: [{id: 'app-with-path', externalUrl: 'https://cms.co/ui'}],
      })

      const result = await findUserApplication(cache, createWorkspacesFromIds(['proj1']))

      expect(result?.id).toBe('app-with-path')
    })

    it('does not match external URL with base path when user is at different path', async () => {
      mockWindowLocation('https://cms.co', '/other')

      const cache = createMockCache({
        proj1: [{id: 'app-with-path', externalUrl: 'https://cms.co/ui'}],
      })

      const result = await findUserApplication(cache, createWorkspacesFromIds(['proj1']))

      expect(result).toBeUndefined()
    })

    it('matches localhost external URL', async () => {
      mockWindowLocation('http://localhost', '/')

      const cache = createMockCache({
        proj1: [{id: 'app-localhost', externalUrl: 'http://localhost'}],
      })

      const result = await findUserApplication(cache, createWorkspacesFromIds(['proj1']))

      expect(result?.id).toBe('app-localhost')
    })

    it('matches localhost with port', async () => {
      mockWindowLocation('http://localhost:3000', '/')

      const cache = createMockCache({
        proj1: [{id: 'app-localhost-port', externalUrl: 'http://localhost:3000'}],
      })

      const result = await findUserApplication(cache, createWorkspacesFromIds(['proj1']))

      expect(result?.id).toBe('app-localhost-port')
    })

    it('matches an external studio by its URL even when it also has a slug', async () => {
      mockWindowLocation('https://cms.co', '/')

      const cache = createMockCache({
        proj1: [{id: 'app-external', slug: 'my-studio', externalUrl: 'https://cms.co'}],
      })

      const result = await findUserApplication(cache, createWorkspacesFromIds(['proj1']))

      expect(result?.id).toBe('app-external')
    })

    it('does not match external URL when origin differs', async () => {
      mockWindowLocation('https://other.co', '/')

      const cache = createMockCache({
        proj1: [{id: 'app-external', externalUrl: 'https://cms.co'}],
      })

      const result = await findUserApplication(cache, createWorkspacesFromIds(['proj1']))

      expect(result).toBeUndefined()
    })
  })

  describe('first workspace behavior', () => {
    it('only checks the first workspace when multiple workspaces exist', async () => {
      mockWindowLocation('https://my-studio.sanity.studio')

      const cache = createMockCache({
        proj1: [{id: 'app-proj1', slug: 'other-studio'}],
        proj2: [{id: 'app-proj2', slug: 'my-studio'}],
      })

      // Even though proj2 has a matching app, only proj1 (first workspace) is checked
      const result = await findUserApplication(cache, createWorkspacesFromIds(['proj1', 'proj2']))

      // Returns undefined because the first workspace (proj1) doesn't have a matching app
      expect(result).toBeUndefined()
      // Only the first workspace's project is fetched
      expect(cache.get).toHaveBeenCalledTimes(1)
    })

    it('returns match when first workspace has matching app', async () => {
      mockWindowLocation('https://my-studio.sanity.studio')

      const cache = createMockCache({
        proj1: [{id: 'app-proj1', slug: 'my-studio'}],
      })

      const result = await findUserApplication(cache, createWorkspacesFromIds(['proj1']))

      expect(result?.id).toBe('app-proj1')
      expect(cache.get).toHaveBeenCalledTimes(1)
    })

    it('passes client to cache.get when workspace is authenticated', async () => {
      mockWindowLocation('https://my-studio.sanity.studio')

      const cache = createMockCache({
        proj1: [{id: 'app-proj1', slug: 'my-studio'}],
      })

      await findUserApplication(cache, createWorkspacesFromIds(['proj1']))

      expect(cache.get).toHaveBeenCalledTimes(1)
      // cache.get now receives only the client
      expect(cache.get).toHaveBeenCalledWith(expect.any(Object))
    })

    it('does not call cache.get for unauthenticated workspaces', async () => {
      mockWindowLocation('https://my-studio.sanity.studio')

      const cache = createMockCache({
        proj1: [{id: 'app-proj1', slug: 'my-studio'}],
      })

      // Create workspace with authenticated: false
      await findUserApplication(
        cache,
        createWorkspaces([{projectId: 'proj1', authenticated: false}]),
      )

      expect(cache.get).not.toHaveBeenCalled()
    })
  })

  describe('error handling', () => {
    // Note: The UserApplicationCache catches errors internally and returns []
    // These tests verify the behavior when the cache returns empty results

    it('returns undefined when cache returns empty for the first workspace', async () => {
      mockWindowLocation('https://my-studio.sanity.studio')

      // Simulate cache behavior when underlying fetch fails (returns empty array)
      const cache: UserApplicationCache = {
        get: vi.fn().mockResolvedValue([]),
      }

      const result = await findUserApplication(cache, createWorkspacesFromIds(['proj1']))

      expect(result).toBeUndefined()
    })

    it('returns undefined when first workspace has no matching apps even if others do', async () => {
      mockWindowLocation('https://my-studio.sanity.studio')

      // Only the first workspace is checked, so even though proj2 has matching apps,
      // if proj1 is empty, the result is undefined
      const cache: UserApplicationCache = {
        get: vi.fn((client: SanityClient) => {
          const {projectId} = client.config()
          if (projectId === 'proj1') {
            return Promise.resolve([]) // First workspace has no apps
          }
          if (projectId === 'proj2') {
            return Promise.resolve([
              toUserApplication({id: 'app-proj2', slug: 'my-studio'}, 'proj2'),
            ])
          }
          return Promise.resolve([])
        }),
      }

      // Only first workspace (proj1) is checked
      const result = await findUserApplication(cache, createWorkspacesFromIds(['proj1', 'proj2']))

      expect(result).toBeUndefined()
    })
  })

  describe('no matching app found', () => {
    it('returns undefined when no apps exist', async () => {
      mockWindowLocation('https://my-studio.sanity.studio')

      const cache = createMockCache({
        proj1: [],
      })

      const result = await findUserApplication(cache, createWorkspacesFromIds(['proj1']))

      expect(result).toBeUndefined()
    })

    it('returns undefined when no apps match origin', async () => {
      mockWindowLocation('https://my-studio.sanity.studio')

      const cache = createMockCache({
        proj1: [
          {id: 'app-1', slug: 'other-studio'},
          {id: 'app-2', externalUrl: 'https://external.com'},
        ],
      })

      const result = await findUserApplication(cache, createWorkspacesFromIds(['proj1']))

      expect(result).toBeUndefined()
    })
  })

  describe('with a message bus host', () => {
    // The app id `stubMessageBusHost` connects Studio as.
    const CONNECTED_APP_ID = 'studio'
    const HOST_APP = {id: 'other-app', externalUrl: 'https://workbench.sanity.run'}

    beforeEach(() => {
      stubMessageBusHost()
      mockWindowLocation('https://workbench.sanity.run', `/studios/${CONNECTED_APP_ID}`)
    })

    it('matches the application Studio connected as, not the host origin', async () => {
      const cache = createMockCache({
        proj1: [HOST_APP, {id: CONNECTED_APP_ID, slug: 'my-studio'}],
      })

      const result = await findUserApplication(cache, createWorkspacesFromIds(['proj1']))

      expect(result?.id).toBe(CONNECTED_APP_ID)
    })

    it('matches the application Studio connected as when it is not legacy', async () => {
      const cache = createMockCache({
        proj1: [HOST_APP, {id: CONNECTED_APP_ID, slug: 'my-studio', isLegacy: false}],
      })

      const result = await findUserApplication(cache, createWorkspacesFromIds(['proj1']))

      expect(result?.id).toBe(CONNECTED_APP_ID)
    })

    it('does not fall back to the host origin when the connected application is not listed', async () => {
      const cache = createMockCache({proj1: [HOST_APP]})

      const result = await findUserApplication(cache, createWorkspacesFromIds(['proj1']))

      expect(result).toBeUndefined()
    })
  })

  describe('longest match consideration', () => {
    it('returns the app with the longest matching address when multiple apps match', async () => {
      // User is at /ui/admin/settings, multiple apps could match
      mockWindowLocation('https://cms.co', '/ui/admin/settings')

      const cache = createMockCache({
        proj1: [
          {id: 'app-short', externalUrl: 'https://cms.co'},
          {id: 'app-medium', externalUrl: 'https://cms.co/ui'},
          {id: 'app-long', externalUrl: 'https://cms.co/ui/admin'},
        ],
      })

      const result = await findUserApplication(cache, createWorkspacesFromIds(['proj1']))

      // The longest match should win
      expect(result?.id).toBe('app-long')
    })

    it('only considers apps from first workspace for longest match', async () => {
      mockWindowLocation('https://cms.co', '/admin/settings')

      const cache = createMockCache({
        proj1: [{id: 'app-short', externalUrl: 'https://cms.co'}],
        proj2: [{id: 'app-long', externalUrl: 'https://cms.co/admin'}],
      })

      const result = await findUserApplication(cache, createWorkspacesFromIds(['proj1', 'proj2']))

      // Only first workspace (proj1) is checked, so app-short is returned
      expect(result?.id).toBe('app-short')
    })
  })

  describe('edge cases', () => {
    it('returns undefined when workspaces array is empty', async () => {
      mockWindowLocation('https://my-studio.sanity.studio', '/')

      const cache = createMockCache()

      const result = await findUserApplication(cache, [])

      expect(result).toBeUndefined()
    })

    it('should not match when origin is a prefix of the external URL but not the same domain', async () => {
      // Ensures location "https://cms.co/" does not match "https://cms.com"
      mockWindowLocation('https://cms.co', '/')

      const cache = createMockCache({
        proj1: [{id: 'app-wrong', externalUrl: 'https://cms.com'}],
      })

      const result = await findUserApplication(cache, createWorkspacesFromIds(['proj1']))

      expect(result).toBeUndefined()
    })

    it('should match when user is at a subpath of the external URL', async () => {
      // User at "https://cms.co/admin/settings" should match "https://cms.co/admin"
      mockWindowLocation('https://cms.co', '/admin/settings')

      const cache = createMockCache({
        proj1: [{id: 'app-with-path', externalUrl: 'https://cms.co/admin'}],
      })

      const result = await findUserApplication(cache, createWorkspacesFromIds(['proj1']))

      expect(result?.id).toBe('app-with-path')
    })

    it('should not match when user is at a different path than the external URL', async () => {
      // User at "https://cms.co/other" should NOT match "https://cms.co/admin"
      mockWindowLocation('https://cms.co', '/other')

      const cache = createMockCache({
        proj1: [{id: 'app-with-path', externalUrl: 'https://cms.co/admin'}],
      })

      const result = await findUserApplication(cache, createWorkspacesFromIds(['proj1']))

      expect(result).toBeUndefined()
    })

    it('does not match partial path segments', async () => {
      mockWindowLocation('https://cms.co', '/administrator')

      const cache = createMockCache({
        proj1: [{id: 'app-admin', externalUrl: 'https://cms.co/admin'}],
      })

      const result = await findUserApplication(cache, createWorkspacesFromIds(['proj1']))

      expect(result).toBeUndefined()
    })
  })
})
