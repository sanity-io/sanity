import {firstValueFrom} from 'rxjs'
import {filter, timeout} from 'rxjs/operators'
import {getPublishedId, type SanityDocument} from 'sanity'

import {type StudioToolContext} from './types'

const READY_TIMEOUT_MS = 15_000

interface ResolvedDocument {
  publishedId: string
  type: string
  document: SanityDocument
}

/** Reads a document as the Studio sees it: the draft when there is one, else the published one. */
export const resolveDocument = async (
  {documentStore}: StudioToolContext,
  documentId: string,
): Promise<ResolvedDocument> => {
  const publishedId = getPublishedId(documentId)
  const type: string | null = await firstValueFrom(
    documentStore.resolveTypeForDocument(publishedId),
  )
  if (!type) {
    throw new Error(`Document "${publishedId}" was not found`)
  }

  const {draft, published} = await firstValueFrom(
    documentStore.pair.editState(publishedId, type).pipe(
      filter((state) => state.ready),
      timeout(READY_TIMEOUT_MS),
    ),
  )
  const document = draft ?? published
  if (!document) {
    throw new Error(`Document "${publishedId}" was not found`)
  }
  return {publishedId, type, document}
}
