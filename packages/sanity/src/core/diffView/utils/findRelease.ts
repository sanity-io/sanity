import {type ReleaseDocument} from '@sanity/client'

import {type TargetPerspective} from '../../perspective/types'
import {getReleaseIdFromReleaseDocumentId} from '../../releases/util/getReleaseIdFromReleaseDocumentId'
import {getVersionFromId, isDraftId, isPublishedId} from '../../util/draftUtils'

/**
 * If the provided document id represents a version, find and return the corresponding release
 * document. Otherwise, return a string literal signifying whether the document id represents a
 * published or draft document.
 *
 * TODO: Return a type compatible with `TargetPerspective` (`"draft"` must be `"drafts"`).
 *
 * @internal
 */
export function findRelease(
  documentId: string,
  releases: ReleaseDocument[],
): TargetPerspective | undefined {
  if (isPublishedId(documentId)) {
    return 'published'
  }

  if (isDraftId(documentId)) {
    return 'draft'
  }

  return (
    releases.find(
      ({_id}) => getReleaseIdFromReleaseDocumentId(_id) === getVersionFromId(documentId),
    ) ?? getVersionFromId(documentId)
  )
}
