import {type SanityClient} from '@sanity/client'
import {describe, expect, it} from 'vitest'

import {
  type CompatibleStudioAppId,
  fetchCreateCompatibleAppId,
  type StudioAppResponse,
} from '../fetchCreateCompatibleAppId'

const hostedApp: StudioAppResponse = {
  id: 'app1',
  slug: 'my-studio',
  externalUrl: null,
  type: 'studio',
  title: 'My studio',
}

describe('fetchCreateCompatibleAppId', () => {
  it(`lists the project's studios from the applications API`, async () => {
    const client = mockRequestClient([hostedApp])

    await fetchCreateCompatibleAppId({
      projectId: 'projectId',
      internalSuffix: 'sanity.studio',
      client,
      checkStudioManifest: async () => true,
      origin: 'https://my-studio.sanity.studio',
    })

    expect(client.requests).toEqual([
      {
        apiVersion: 'vX',
        request: {
          method: 'GET',
          url: '/projects/projectId/applications',
          query: {type: 'studio', limit: 'none'},
        },
      },
    ])
  })

  it(`should return hosted app matching origin`, async () => {
    const apps = [hostedApp]
    const client = mockRequestClient(apps)

    const result = await fetchCreateCompatibleAppId({
      projectId: 'projectId',
      internalSuffix: 'sanity.studio',
      client,
      checkStudioManifest: async () => true,
      origin: 'https://my-studio.sanity.studio',
    })

    const expected: CompatibleStudioAppId = {
      appId: 'app1',
      studioApps: [
        {
          ...apps[0],
          studioUrl: 'https://my-studio.sanity.studio',
        },
      ],
    }
    expect(result).toEqual(expected)
  })

  it(`should return external app matching origin`, async () => {
    const apps: StudioAppResponse[] = [
      {
        id: 'app1',
        slug: null,
        externalUrl: 'https://custom-deploy.com',
        type: 'studio',
        title: 'Custom studio',
      },
    ]
    const client = mockRequestClient(apps)

    const result = await fetchCreateCompatibleAppId({
      projectId: 'projectId',
      internalSuffix: 'sanity.studio',
      client,
      checkStudioManifest: async () => true,
      origin: 'https://custom-deploy.com',
    })

    const expected: CompatibleStudioAppId = {
      appId: 'app1',
      studioApps: [
        {
          ...apps[0],
          studioUrl: 'https://custom-deploy.com',
        },
      ],
    }
    expect(result).toEqual(expected)
  })

  it(`serves a studio at its external URL over its slug, and a studio with neither at no URL`, async () => {
    const apps: StudioAppResponse[] = [
      {id: 'neither', slug: null, externalUrl: null, type: 'studio'},
      {id: 'both', slug: 'my-studio', externalUrl: 'https://custom-deploy.com', type: 'studio'},
    ]
    const client = mockRequestClient(apps)

    const result = await fetchCreateCompatibleAppId({
      projectId: 'projectId',
      internalSuffix: 'sanity.studio',
      client,
      checkStudioManifest: async () => true,
      origin: 'https://custom-deploy.com',
    })

    const expected: CompatibleStudioAppId = {
      appId: 'both',
      studioApps: [
        {...apps[0], studioUrl: undefined},
        {...apps[1], studioUrl: 'https://custom-deploy.com'},
      ],
    }
    expect(result).toEqual(expected)
  })

  it(`should return hosted app matching fallback origin`, async () => {
    const apps = [hostedApp]
    const client = mockRequestClient(apps)

    const result = await fetchCreateCompatibleAppId({
      projectId: 'projectId',
      internalSuffix: 'sanity.studio',
      client,
      checkStudioManifest: async () => true,
      fallbackOrigin: 'my-studio.sanity.studio',
      origin: 'http://localhost:3333',
    })

    const expected: CompatibleStudioAppId = {
      appId: 'app1',
      studioApps: [
        {
          ...apps[0],
          studioUrl: 'https://my-studio.sanity.studio',
        },
      ],
    }

    expect(result).toEqual(expected)
  })

  it(`should return undefined appId when app does not have manifest`, async () => {
    const apps = [hostedApp]
    const client = mockRequestClient(apps)

    const result = await fetchCreateCompatibleAppId({
      projectId: 'projectId',
      internalSuffix: 'sanity.studio',
      client,
      checkStudioManifest: async () => false,
      fallbackOrigin: 'my-studio.sanity.studio',
      origin: 'http://localhost:3333',
    })

    const expected: CompatibleStudioAppId = {
      appId: 'app1',
      studioApps: [
        {
          ...apps[0],
          studioUrl: 'https://my-studio.sanity.studio',
        },
      ],
    }

    expect(result).toEqual(expected)
  })
})

function mockRequestClient(apps: StudioAppResponse[]) {
  const requests: {apiVersion: string; request: unknown}[] = []
  const client = {
    requests,
    withConfig: ({apiVersion}: {apiVersion: string}) => ({
      request: async (request: unknown) => {
        requests.push({apiVersion, request})
        return {data: apps, nextCursor: null}
      },
    }),
  }
  return client as unknown as SanityClient & {requests: typeof requests}
}
