import {createClient, type StackablePerspective} from '@sanity/client'
import {type SanityDocumentLike} from '@sanity/types'
import {NEVER, of} from 'rxjs'

import {createPreviewObserver} from '../../src/core/preview/createPreviewObserver'
import {
  createDocumentPreviewStore,
  type DocumentPreviewStore,
} from '../../src/core/preview/documentPreviewStore'
import {type ObservePathsFn} from '../../src/core/preview/types'
import {getPublishedId} from '../../src/core/util/draftUtils'

function idsInPerspective(
  publishedId: string,
  perspective: StackablePerspective[] | undefined,
): string[] {
  const layered = (perspective ?? []).flatMap((layer) => {
    if (layer === 'published') return []
    if (layer === 'drafts') return [`drafts.${publishedId}`]
    return [`versions.${layer}.${publishedId}`]
  })
  return [...layered, publishedId]
}

/** A preview store over `documents`, resolving perspective stacks as the API does; preparing runs as in the Studio. */
export function createTestPreviewStore(documents: SanityDocumentLike[]): DocumentPreviewStore {
  const documentsById = new Map(documents.map((document) => [document._id, document]))

  const observePaths: ObservePathsFn = (value, paths, _apiConfig, perspective) => {
    const publishedId = getPublishedId('_id' in value ? value._id : '')
    const document = idsInPerspective(publishedId, perspective)
      .map((id) => documentsById.get(id))
      .find(Boolean)
    if (document === undefined) {
      return of(null)
    }
    const selected = paths.map((path) => (Array.isArray(path) ? path[0] : path))
    return of({
      _id: document._id,
      _type: document._type,
      ...Object.fromEntries(selected.map((field) => [field, document[field]])),
    })
  }

  const store = createDocumentPreviewStore({
    client: createClient({projectId: 'test', dataset: 'test', apiVersion: '2025-02-19'}),
    globalListenerStore: {globalListener: NEVER, invalidationChannel: NEVER},
  })

  return {
    ...store,
    observeForPreview: createPreviewObserver({
      observeDocumentTypeFromId: () => of(undefined),
      observePaths,
    }),
  }
}
