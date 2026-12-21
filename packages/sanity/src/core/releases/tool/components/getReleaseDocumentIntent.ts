import {type ReleaseState} from '@sanity/client'

import {getPublishedId} from '../../../util/draftUtils'
import {encodeVariantLinkParam} from '../../../variants/util/variantSelection'
import {getReleaseIdFromReleaseDocumentId} from '../../util/getReleaseIdFromReleaseDocumentId'

const isArchivedRelease = (releaseState: ReleaseState | undefined) =>
  releaseState === 'archived' || releaseState === 'archiving' || releaseState === 'unarchiving'

interface ReleaseDocumentIntentOptions {
  documentId: string
  documentTypeName: string
  releaseId: string
  releaseState?: ReleaseState
  documentRevision?: string
  isCardinalityOneRelease?: boolean
  /** Variant id. Written on the link as `variant:<shortId>`. */
  variantId?: string
  /** Optional field path (stringified) to focus when the document opens. */
  path?: string
}

/**
 * The perspective a document version of a release opens in: the release, and the variant the
 * version targets, in the format of the `variant` sticky param. Shared by the `edit` intent and the
 * release detail page's own editor, so both show the same version.
 *
 * @internal
 */
export function getReleaseDocumentPerspective({
  releaseId,
  variantId,
}: {
  releaseId: string
  variantId?: string
}): {perspectiveName: string; variantName: string | undefined} {
  return {
    perspectiveName: getReleaseIdFromReleaseDocumentId(releaseId),
    variantName: variantId ? encodeVariantLinkParam(variantId) : undefined,
  }
}

/**
 * Builds the `edit` intent params and search params used to open a document version
 * within a release perspective. Shared so that both the document preview link and the
 * validation deep-link resolve to the exact same document/perspective.
 *
 * @internal
 */
export function getReleaseDocumentIntent({
  documentId,
  documentTypeName,
  releaseId,
  releaseState,
  documentRevision,
  isCardinalityOneRelease,
  variantId,
  path,
}: ReleaseDocumentIntentOptions): {
  params: Record<string, string | undefined>
  searchParams: [string, string][] | undefined
} {
  const {perspectiveName: releaseName, variantName} = getReleaseDocumentPerspective({
    releaseId,
    variantId,
  })

  let intentParams: Record<string, string | undefined> = {}
  if (isCardinalityOneRelease) {
    intentParams = {scheduledDraft: releaseName}
  } else if (releaseState === 'published') {
    // We are inspecting this document through the published view of the doc.
    intentParams = {
      rev: `@release:${releaseName}`,
      inspect: 'sanity/structure/history',
    }
  } else if (releaseState === 'archived') {
    // We are "faking" the release as if it is still valid only to render the document
    intentParams = {
      rev: '@lastEdited',
      inspect: 'sanity/structure/history',
      historyEvent: documentRevision,
      historyVersion: releaseName,
      archivedRelease: 'true',
    }
  }

  const variantSearchParams: [string, string][] = variantName ? [['variant', variantName]] : []

  let searchParams: [string, string][] | undefined
  if (isArchivedRelease(releaseState)) {
    searchParams = undefined
  } else if (isCardinalityOneRelease) {
    // The scheduled draft perspective comes from the `scheduledDraft` param, only the variant is sticky.
    searchParams = variantId ? variantSearchParams : undefined
  } else {
    searchParams = [
      ...variantSearchParams,
      ['perspective', releaseState === 'published' ? 'published' : releaseName],
    ]
  }

  return {
    params: {
      id: getPublishedId(documentId),
      type: documentTypeName,
      ...intentParams,
      ...(path ? {path} : {}),
    },
    searchParams,
  }
}
