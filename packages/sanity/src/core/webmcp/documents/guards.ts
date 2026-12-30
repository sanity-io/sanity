import {isActionEnabled} from '@sanity/schema/_internal'
import {type ObjectSchemaType, type SanityDocument} from '@sanity/types'
import {firstValueFrom} from 'rxjs'

import {isGoingToUnpublish} from '../../releases/util/isGoingToUnpublish'
import {type GrantsStore} from '../../store/grants/types'
import {isSystemBundle} from '../../util/draftUtils'
import {getDocumentVersionVariantId} from '../../util/getDocumentVersionVariant'
import {CapabilityError} from '../errors'
import {type CapabilityDocumentSnapshot} from '../types'
import {type DocumentFacts, listVersions} from './documentTarget'

const notEditable = (message: string) => new CapabilityError('TARGET_NOT_EDITABLE', message)

/** @internal */
export interface VersionGuardOptions {
  snapshot: CapabilityDocumentSnapshot
  /** The document of the release or other bundle that `snapshot.version` names. */
  versionDocument: SanityDocument | null
  schemaType: ObjectSchemaType
  facts: DocumentFacts
}

const assertBundleIsEditable = ({snapshot, versionDocument, facts}: VersionGuardOptions) => {
  const {version} = snapshot
  if (facts.release && facts.release.state !== 'active') {
    throw notEditable(
      `Release "${version}" is ${facts.release.state}, so its documents are locked. Choose another version.`,
    )
  }
  if (!versionDocument) {
    throw notEditable(
      `The document is not in release "${version}". A person has to add it, or choose one of its versions: ${listVersions(facts)}.`,
    )
  }
  if (getDocumentVersionVariantId(versionDocument)) {
    throw notEditable('This version is a variant. Variants can only be edited in the Studio.')
  }
  if (isGoingToUnpublish(versionDocument)) {
    throw notEditable(
      `Release "${version}" will unpublish the document, so there is nothing to edit in it.`,
    )
  }
}

const assertBaseIsEditable = ({snapshot, schemaType, facts}: VersionGuardOptions) => {
  if (schemaType.liveEdit) {
    if (!snapshot.draft) return
    throw notEditable(
      'Documents of this type are edited live, but this one still has a draft. A person has to publish or discard it first.',
    )
  }
  if (snapshot.version === 'published') {
    throw notEditable('The published version cannot be edited. Use version "drafts".')
  }
  if (!snapshot.current) {
    throw notEditable(
      `The document only exists in ${listVersions(facts)}. Pass one of them as "version".`,
    )
  }
}

/**
 * Whether the Studio lets anyone edit this version, so also before a person is asked to approve.
 *
 * @internal
 */
export const assertVersionIsEditable = (options: VersionGuardOptions): void => {
  const {snapshot, versionDocument, facts, schemaType} = options
  if (!snapshot.current && !versionDocument && facts.versions.length === 0) {
    throw new CapabilityError('NOT_FOUND', `There is no document "${snapshot.id}" yet.`)
  }
  if (isSystemBundle(snapshot.version)) assertBaseIsEditable(options)
  else assertBundleIsEditable(options)

  if (!isActionEnabled(schemaType, 'update')) {
    throw notEditable(`The schema does not allow editing documents of type "${schemaType.name}".`)
  }
}

/** @internal */
export const assertCanvasAllowsEdit = (
  {canvasLinks}: Pick<DocumentFacts, 'canvasLinks'>,
  documentId: string,
): void => {
  const isLocked = canvasLinks.some(
    (link) => link.studioDocumentId === documentId && !link.isStudioDocumentEditable,
  )
  if (!isLocked) return
  throw notEditable(
    'The document is linked to Canvas and can only be edited there. A person can unlink it in the Studio.',
  )
}

/** @internal */
export const assertPermission = async (
  grantsStore: GrantsStore,
  permission: 'create' | 'update',
  document: SanityDocument,
): Promise<void> => {
  const {granted} = await firstValueFrom(grantsStore.checkDocumentPermission(permission, document))
  if (granted) return
  throw new CapabilityError(
    'NO_PERMISSION',
    `The user's role does not allow them to ${permission} this document.`,
  )
}
