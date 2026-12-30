import {isGoingToUnpublish} from '../../releases/util/isGoingToUnpublish'
import {type EditStateFor} from '../../store/document/document-pair/editState'
import {type CapabilityDocumentSnapshot} from '../types'

/**
 * A type with live edit has no drafts, so the published document is the one to edit. A draft that
 * exists anyway stays what the editor shows.
 */
const getShownVersion = (version: string, state: EditStateFor): string =>
  version === 'drafts' && state.liveEditSchemaType && !state.draft ? 'published' : version

const getCurrent = (version: string, {draft, published, version: inBundle}: EditStateFor) => {
  if (version === 'published') return published
  if (version === 'drafts') return draft ?? published
  if (inBundle && isGoingToUnpublish(inBundle)) return published
  return inBundle ?? draft ?? published
}

/** @internal */
export const createSnapshot = (
  selectedVersion: string,
  state: EditStateFor,
): CapabilityDocumentSnapshot => {
  const version = getShownVersion(selectedVersion, state)
  const current = getCurrent(version, state)
  return {
    id: state.id,
    type: state.type,
    version,
    current,
    draft: state.draft,
    published: state.published,
    revision: current?._rev ?? null,
  }
}
