import {type SanityClient} from '@sanity/client'

import {createSearch} from '../../search/search'
import {DEFAULT_STUDIO_CLIENT_OPTIONS} from '../../studioClient'
import {getDraftId, getPublishedId} from '../../util/draftUtils'
import {CapabilityError} from '../errors'
import {type AgentToolFactory, type WebMcpStudioState} from '../types'
import {readFirst} from './readFirst'
import {readOffset, readText} from './readInput'
import {readPreview} from './readPreview'
import {getJsonLength, MAX_RESULT_LENGTH, paginate} from './resultBudget'
import {getDocumentType, getDocumentTypes} from './schemaPath'
import {assertVersion, findRelease, getPerspectiveStack, getSelectedVariantName} from './versions'

const PAGE_SIZE = 10
/** A search ranks everything up to the page again, so far pages are slow. */
const MAX_OFFSET = 500
const TIMEOUT_MS = 20_000
const REQUEST_TAG = 'webmcp.find-documents'

interface SearchRequest {
  query: string
  typeName: string | undefined
  version: string | undefined
  offset: number
  signal: AbortSignal
}

interface FoundDocument {
  documentId: string
  typeName: string
}

const getClient = ({workspace}: WebMcpStudioState): SanityClient =>
  workspace.getClient(DEFAULT_STUDIO_CLIENT_OPTIONS)

const searchDocuments = async (
  state: WebMcpStudioState,
  {query, typeName, version, offset, signal}: SearchRequest,
): Promise<{documents: FoundDocument[]; hasMore: boolean}> => {
  const {search} = state.workspace
  const types = typeName
    ? [getDocumentType(state, typeName)]
    : getDocumentTypes(state).filter((type) => type.__experimental_omnisearch_visibility !== false)
  const isRelease = findRelease(state, version) !== undefined

  const scope = isRelease
    ? ({
        // A perspective would also return the documents that the release does not change
        perspective: 'raw',
        filter: 'sanity::partOfRelease($releaseId)',
        params: {releaseId: version},
      } as const)
    : {
        perspective: getPerspectiveStack(state, version),
        variant: getSelectedVariantName(state),
      }

  const limit = offset + PAGE_SIZE + 1
  const results = await readFirst(
    createSearch(types, getClient(state), {
      ...scope,
      strategy: search.strategy,
      tag: REQUEST_TAG,
      unique: true,
    })(
      {query, types},
      query
        ? {limit}
        : {limit, skipSortByScore: true, sort: [{field: '_updatedAt', direction: 'desc'}]},
    ),
    {signal, timeoutMs: TIMEOUT_MS, fallback: null},
  )
  if (!results) throw new CapabilityError('TIMED_OUT', 'The search took too long. Narrow it down.')

  const found = new Map(
    results.hits.map(({hit}) => [
      getPublishedId(hit._id),
      {documentId: getPublishedId(hit._id), typeName: hit._type},
    ]),
  )
  const documents = [...found.values()].slice(offset, offset + PAGE_SIZE)
  return {documents, hasMore: found.size > offset + documents.length}
}

const readExistingIds = async (
  state: WebMcpStudioState,
  documents: readonly FoundDocument[],
  signal: AbortSignal,
): Promise<Set<string>> => {
  if (documents.length === 0) return new Set()
  const ids = documents.flatMap(({documentId}) => [documentId, getDraftId(documentId)])
  const existing = await getClient(state).fetch<string[]>(
    '*[_id in $ids]._id',
    {ids},
    {perspective: 'raw', tag: REQUEST_TAG, signal},
  )
  return new Set(existing)
}

/**
 * `studio_find_documents`: the Studio's own search.
 *
 * @internal
 */
export const createFindDocumentsTool: AgentToolFactory = ({getStudioState}) => ({
  name: 'studio_find_documents',
  title: 'Find documents',
  description:
    'Searches documents by text, type or both, and returns ids and titles. Without `query` the most recently edited come first. Shows documents as in the release and variant the user has selected. With a release as `version` it returns only the documents in that release. Follow `nextOffset` for more.',
  inputSchema: {
    type: 'object',
    properties: {
      query: {type: 'string', description: 'Words to search for'},
      type: {type: 'string', description: 'A document type from studio_describe_schema'},
      version: {
        type: 'string',
        description:
          '`drafts`, `published` or a release id. Defaults to what the user has selected',
      },
      offset: {type: 'integer', description: '`nextOffset` of the previous call'},
    },
  },
  effect: 'none',
  isOutputUntrusted: true,
  execute: async (input, {signal = new AbortController().signal}) => {
    const state = getStudioState()
    const version = readText(input, 'version')
    const offset = readOffset(input, MAX_OFFSET)
    assertVersion(state, version)

    const {documents, hasMore} = await searchDocuments(state, {
      query: readText(input, 'query') ?? '',
      typeName: readText(input, 'type'),
      version,
      offset,
      signal,
    })

    const existingIds = await readExistingIds(state, documents, signal)
    const perspective = getPerspectiveStack(state, version)
    const described = await Promise.all(
      documents.map(async ({documentId, typeName}) => {
        const type = getDocumentType(state, typeName)
        const preview = await readPreview(
          state,
          {_id: documentId, _type: typeName},
          {type, perspective, variant: getSelectedVariantName(state), signal},
        )
        return {
          documentId,
          type: typeName,
          ...preview,
          hasDraft: existingIds.has(getDraftId(documentId)),
          isPublished: existingIds.has(documentId),
        }
      }),
    )

    const summary = {version: version ?? state.perspective.bundle}
    const page = paginate(described, {
      offset: 0,
      maxLength: MAX_RESULT_LENGTH - getJsonLength(summary) - 40,
    })
    const isCut = page.nextOffset !== undefined || hasMore
    const nextOffset = offset + page.items.length
    return {
      ...summary,
      documents: page.items,
      ...(isCut && nextOffset <= MAX_OFFSET ? {nextOffset} : {}),
      ...(isCut && nextOffset > MAX_OFFSET ? {note: 'There are more. Narrow the search.'} : {}),
    }
  },
})
