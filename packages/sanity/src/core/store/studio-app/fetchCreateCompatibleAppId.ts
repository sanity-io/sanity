import {type SanityClient} from '@sanity/client'

import {isStaging} from '../../environment/isStaging'
import {checkStudioManifestExists} from './checkStudioManifestExists'

export interface StudioAppResponse {
  id: string
  title?: string
  type: 'studio' | string
  /** A hosted studio is served at `<slug>.sanity.studio` */
  slug: string | null
  /** Where an external studio is served, which takes precedence over `slug` */
  externalUrl: string | null
}

export interface StudioApp extends StudioAppResponse {
  studioUrl: string | undefined
}

export interface CompatibleStudioAppId {
  /**
   * AppId to use for the current origin
   */
  appId: string | undefined

  /**
   * All available studio apps
   */
  studioApps: StudioApp[]
}

const internalUrlSuffix = isStaging ? 'studio.sanity.work' : 'sanity.studio'

async function fetchStudiosWithUrl(
  client: SanityClient,
  projectId: string,
  internalSuffix: string,
) {
  // The applications API is only served on the experimental API version
  const {data: apps} = await client.withConfig({apiVersion: 'vX'}).request<{
    data: StudioAppResponse[]
  }>({
    method: 'GET',
    url: `/projects/${projectId}/applications`,
    query: {type: 'studio', limit: 'none'},
  })

  return apps.map((app) => ({
    ...app,
    studioUrl: getStudioUrl(app, internalSuffix),
  }))
}

export async function fetchCreateCompatibleAppId(args: {
  projectId: string
  client: SanityClient
  fallbackOrigin?: string
  internalSuffix?: string
  checkStudioManifest?: (studioHost: string) => Promise<boolean>
  origin?: string
}): Promise<CompatibleStudioAppId> {
  const {
    projectId,
    client,
    fallbackOrigin,
    internalSuffix = internalUrlSuffix,
    checkStudioManifest = checkStudioManifestExists,
    origin = window.location?.origin,
  } = args
  const appsWithStudioUrl = await fetchStudiosWithUrl(client, projectId, internalSuffix)

  const appMatchingOrigin = appsWithStudioUrl.find((app) => {
    return app && origin && app.studioUrl?.startsWith(origin)
  })

  if (appMatchingOrigin?.studioUrl) {
    const manifest = await checkStudioManifest(appMatchingOrigin.studioUrl)
    if (manifest) {
      return {
        appId: appMatchingOrigin.id,
        studioApps: appsWithStudioUrl,
      }
    }
  }

  const appMatchingFallback = appsWithStudioUrl.find((app) => {
    return app && fallbackOrigin && app.studioUrl?.startsWith(`https://${fallbackOrigin}`)
  })

  return {
    appId: appMatchingFallback?.id,
    studioApps: appsWithStudioUrl,
  }
}

function getStudioUrl(app: StudioAppResponse, internalSuffix: string): string | undefined {
  if (app.externalUrl) return app.externalUrl
  return app.slug ? `https://${app.slug}.${internalSuffix}` : undefined
}
