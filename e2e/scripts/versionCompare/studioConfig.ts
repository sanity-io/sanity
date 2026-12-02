export interface StudioConfigOptions {
  dataset: string
  projectId: string
}

/** Where the studio is mounted: the bench loads this root, signed out and signed in. */
export const STUDIO_URL = '/'

/**
 * The studio both versions are built from. It is written over `dev/starter-studio` in each
 * checkout, which exists on every ref and already depends on `sanity`, so no install or
 * lockfile change is needed and both builds compile byte-identical configuration. It is the
 * smallest studio there is: no plugins, no tools and no schema, so the root shows the "No
 * configured tools" screen. It auto-updates like a deployed studio, so `sanity` loads from the
 * staging module CDN, which also points the studio at the staging API.
 */
export function renderStudioConfig({dataset, projectId}: StudioConfigOptions): {
  cli: string
  config: string
} {
  return {
    cli: `import {defineCliConfig} from 'sanity/cli'

export default defineCliConfig({
  api: {projectId: ${JSON.stringify(projectId)}, dataset: ${JSON.stringify(dataset)}},
  deployment: {autoUpdates: true},
})
`,
    config: `import {defineConfig} from 'sanity'

const projectId = ${JSON.stringify(projectId)}
const dataset = ${JSON.stringify(dataset)}
const studioUrl = ${JSON.stringify(STUDIO_URL)}

export default defineConfig({
  basePath: studioUrl,
  projectId: projectId || '',
  dataset: dataset || '',
  announcements: {enabled: false},
})
`,
  }
}
