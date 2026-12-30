import {type SanityClient} from '@sanity/client'
import {catchError, distinctUntilChanged, map, merge, type Observable, of, takeUntil} from 'rxjs'

import {DOCUMENT_SYSTEM_FIELD} from '../../preview/constants'
import {type RawDocumentSystem} from '../../releases/util/resolveVersionSystem'
import {isVersionId} from '../../util/draftUtils'
import {type DocumentVariantType, getDocumentVariantType} from '../../util/getDocumentVariantType'
import {loadLastRevisionDocuments} from '../history/lastRevisionDocumentsLoader'

/**
 * The variant type of a document, read from its `_system` metadata.
 *
 * Release versions and variant documents share the `versions.<scope>.<id>` id shape: only the
 * `_system` of a variant (the ones carrying `group`) says whether it is the published, draft or
 * release one. Any other document, or one that does not exist, has the type its id names.
 */
export function getDocumentVariantTypeFromSystem(
  documentId: string,
  document: {[DOCUMENT_SYSTEM_FIELD]?: unknown} | null | undefined,
): DocumentVariantType {
  const system = document?.[DOCUMENT_SYSTEM_FIELD] as RawDocumentSystem | null | undefined
  if (!system?.group) return getDocumentVariantType(documentId)
  if (system.release) return 'version'
  if (!system.bundleId) return 'published'
  return system.bundleId === 'drafts' ? 'draft' : 'version'
}

/**
 * Resolves the variant type of the document the events store is created for. Draft and published
 * ids name their type; for `versions.` ids it is read from the `_system` of the document's last
 * revision in the History API, so it resolves for deleted documents too. Without a revision (the
 * document has no history yet) or when the request fails, the type the id names is used.
 *
 * A document that does not exist yet (a draft variant typed into existence) has no revision, and
 * the History API may lag right after its creation, so once `createdDocument$` emits the document,
 * its type is read from it instead.
 */
export function fetchDocumentVariantType({
  client,
  documentId,
  createdDocument$,
}: {
  client: SanityClient
  documentId: string
  createdDocument$: Observable<{[DOCUMENT_SYSTEM_FIELD]?: unknown}>
}): Observable<DocumentVariantType> {
  const lastRevision$ = isVersionId(documentId)
    ? loadLastRevisionDocuments(client, [documentId]).pipe(
        map(([document]) => getDocumentVariantTypeFromSystem(documentId, document)),
        catchError(() => of(getDocumentVariantType(documentId))),
      )
    : of(getDocumentVariantType(documentId))

  return merge(
    lastRevision$.pipe(takeUntil(createdDocument$)),
    createdDocument$.pipe(
      map((document) => getDocumentVariantTypeFromSystem(documentId, document)),
    ),
  ).pipe(distinctUntilChanged())
}
