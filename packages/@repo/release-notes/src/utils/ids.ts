import {createPublishedId, getDraftId, getVersionId} from '@sanity/id-utils'

/**
 * The `releaseAutomation.source` of changelog documents for releases from `main`. A maintenance
 * branch (e.g. `v6`) passes its own source, such as `studio-v6`.
 */
export const DEFAULT_SOURCE = 'studio'

const createId = (releaseId: string, input: string) => {
  const published = createPublishedId(input)
  return {published, version: getVersionId(published, releaseId), draft: getDraftId(published)}
}

export function getSanityDocumentIdsForBaseVersion(
  baseVersion: string,
  source: string = DEFAULT_SOURCE,
) {
  // The default source is left out of the key so the ids of documents created before sources
  // existed stay the same. Any other source (a maintenance branch) gets ids of its own, so its
  // release can't collide with a release from main that has the same base version.
  const key = source === DEFAULT_SOURCE ? baseVersion : `${source}:${baseVersion}`
  const baseVersionId = Buffer.from(key).toString('base64url')

  const releaseId = `rstudio-${baseVersionId}`

  const changelogDocumentId = createId(releaseId, `studio-${baseVersionId}`)
  const apiVersionDocId = createId(releaseId, `${changelogDocumentId.published}-api-version`)

  return {releaseId, changelogDocumentId, apiVersionDocId}
}
