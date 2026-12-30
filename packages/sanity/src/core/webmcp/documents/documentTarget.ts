import {type SanityClient} from '@sanity/client'
import {type SanityDocument} from '@sanity/types'

import {type PerspectiveContextValue} from '../../perspective/types'
import {getReleaseDocumentIdFromReleaseId} from '../../releases/util/getReleaseDocumentIdFromReleaseId'
import {
  getPublishedId,
  getVersionFromId,
  isDraftId,
  isPublishedId,
  isSystemBundle,
} from '../../util/draftUtils'
import {CapabilityError} from '../errors'
import {type DocumentServiceTarget} from '../types'

/** @internal */
export interface ParsedTarget {
  publishedId: string
  /** `drafts`, `published`, or the name of a release or other bundle. */
  version: string
  /** Whether the caller chose the version. Otherwise it is what the user has selected. */
  isExplicit: boolean
}

const DOCUMENT_ID = /^[a-zA-Z0-9_][a-zA-Z0-9._-]{0,127}$/
const VERSION = /^[a-zA-Z0-9_-]+$/

/** @internal */
export const isValidDocumentId = (id: unknown): id is string =>
  typeof id === 'string' && DOCUMENT_ID.test(id) && !id.includes('..')

const getVersionOfId = (id: string): string | undefined =>
  isDraftId(id) ? 'drafts' : getVersionFromId(id)

/** @internal */
export const parseTarget = (
  {documentId, version}: Pick<DocumentServiceTarget, 'documentId' | 'version'>,
  perspective: Pick<PerspectiveContextValue, 'bundle'>,
): ParsedTarget => {
  if (!isValidDocumentId(documentId)) {
    throw new CapabilityError('INVALID_INPUT', `"${documentId}" is not a document id.`)
  }
  if (version !== undefined && !VERSION.test(version)) {
    throw new CapabilityError(
      'INVALID_INPUT',
      `"${version}" is not a version. Use "drafts", "published" or a release id.`,
    )
  }
  const versionOfId = getVersionOfId(documentId)
  if (versionOfId && version && versionOfId !== version) {
    throw new CapabilityError(
      'INVALID_INPUT',
      `"${documentId}" is in "${versionOfId}", but "version" is "${version}". Leave one of them out.`,
    )
  }
  const chosen = version ?? versionOfId
  return {
    publishedId: getPublishedId(documentId),
    version: chosen ?? perspective.bundle,
    isExplicit: chosen !== undefined,
  }
}

/** @internal */
export interface DocumentFacts {
  versions: Pick<SanityDocument, '_id' | '_type' | '_system'>[]
  canvasLinks: {studioDocumentId: string; isStudioDocumentEditable?: boolean | null}[]
  release: {state: string} | null
}

const FACTS_QUERY = `{
  "versions": *[sanity::versionOf($publishedId)]{_id, _type, _system},
  "canvasLinks": *[
    _type == "sanity.canvas.link" &&
    studioDocumentId in *[sanity::versionOf($publishedId)]._id
  ]{studioDocumentId, isStudioDocumentEditable},
  "release": *[_id == $releaseDocumentId][0]{state}
}`

/**
 * What the document's own edit state does not tell: which versions exist, whether Canvas owns one,
 * and the state of the release.
 *
 * @internal
 */
export const fetchDocumentFacts = (
  client: SanityClient,
  {publishedId, version}: ParsedTarget,
  signal?: AbortSignal,
): Promise<DocumentFacts> =>
  client.fetch<DocumentFacts>(
    FACTS_QUERY,
    {publishedId, releaseDocumentId: getReleaseDocumentIdFromReleaseId(version)},
    {perspective: 'raw', useCdn: false, tag: 'webmcp.document-facts', signal},
  )

/** @internal */
export const listVersions = ({versions}: DocumentFacts): string =>
  versions.map(({_id}) => `"${isPublishedId(_id) ? 'published' : getVersionOfId(_id)}"`).join(', ')

/** The document store names a version only when it is not the draft or the published document. */
export const getPairVersion = (version: string): string | undefined =>
  isSystemBundle(version) ? undefined : version
