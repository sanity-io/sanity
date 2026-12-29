import {type ReleaseDocument} from '@sanity/client'
import {useCallback} from 'react'
import {type SearchParam, useRouter} from 'sanity/router'

import {getDocumentVersionVariantId} from '../../../util/getDocumentVersionVariant'
import {getVariantId} from '../../../variants/tool/util'
import {getReleaseDocumentPerspective} from '../components/getReleaseDocumentIntent'
import {type DocumentInRelease} from './types'

/**
 * The search param of the release detail route that holds the document open in the editor panel:
 * the `_id` of its version in the release, which tells apart two variants of the same document.
 */
const RELEASE_DOCUMENT_SEARCH_PARAM_KEY = 'document'

const EMPTY_SEARCH_PARAMS: SearchParam[] = []

/** @internal */
export function getSelectedReleaseDocumentId(
  searchParams: SearchParam[] | undefined,
): string | undefined {
  return (
    new URLSearchParams(searchParams).get(RELEASE_DOCUMENT_SEARCH_PARAM_KEY)?.trim() || undefined
  )
}

/**
 * The search params with `documentId` as the selected document, or without a selected document.
 * Other search params are kept.
 *
 * @internal
 */
export function withSelectedReleaseDocument(
  searchParams: SearchParam[] | undefined,
  documentId: string | undefined,
): SearchParam[] {
  const rest = (searchParams ?? EMPTY_SEARCH_PARAMS).filter(
    ([key]) => key !== RELEASE_DOCUMENT_SEARCH_PARAM_KEY,
  )
  return documentId ? [...rest, [RELEASE_DOCUMENT_SEARCH_PARAM_KEY, documentId]] : rest
}

/** @internal */
export function findReleaseDocument(
  documents: DocumentInRelease[],
  documentId: string | undefined,
): DocumentInRelease | undefined {
  if (!documentId) return undefined
  return documents.find((row) => !row.isPending && row.document._id === documentId)
}

/**
 * The document of the release open in the release detail page's editor panel, kept in the
 * `document` search param so that the browser's back button closes the panel and the URL can be
 * shared. Opening a document also selects its release, and the variant its version targets, as the
 * studio's perspective, so the editor shows that version and its perspective picker and variant
 * menu work as they do in Structure.
 *
 * @internal
 */
export function useReleaseDocumentSelection({
  release,
  documents,
}: {
  release: ReleaseDocument | undefined
  documents: DocumentInRelease[]
}): {
  selectedDocumentId: string | undefined
  openDocument: (documentId: string) => void
  closeDocument: () => void
} {
  const {navigate, state} = useRouter()
  const selectedDocumentId = getSelectedReleaseDocumentId(state._searchParams)

  const openDocument = useCallback(
    (documentId: string) => {
      const row = findReleaseDocument(documents, documentId)
      if (!row || !release) return
      const variantRef = getDocumentVersionVariantId({_system: row.document._system})
      const {perspectiveName, variantName} = getReleaseDocumentPerspective({
        releaseId: release._id,
        variantId: variantRef ? getVariantId(variantRef) : undefined,
      })
      navigate({
        state: {
          ...state,
          _searchParams: withSelectedReleaseDocument(state._searchParams, documentId),
        },
        stickyParams: {perspective: perspectiveName, variant: variantName ?? null},
      })
    },
    [documents, navigate, release, state],
  )

  const closeDocument = useCallback(() => {
    if (!getSelectedReleaseDocumentId(state._searchParams)) return
    navigate({...state, _searchParams: withSelectedReleaseDocument(state._searchParams, undefined)})
  }, [navigate, state])

  return {selectedDocumentId, openDocument, closeDocument}
}
