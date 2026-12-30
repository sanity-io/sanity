import {CapabilityError} from '../errors'
import {type CapabilityDocumentSnapshot, type WebMcpRuntime} from '../types'
import {clipText} from './resultBudget'
import {getDocumentType} from './schemaPath'
import {assertVersion} from './versions'

/** @internal */
export interface DocumentRequest {
  documentId: string
  version: string | undefined
  signal: AbortSignal
}

type ExistingDocument = CapabilityDocumentSnapshot & {
  current: NonNullable<CapabilityDocumentSnapshot['current']>
}

type ResolveRuntime = Pick<WebMcpRuntime, 'documents' | 'getStudioState'>

const hasContent = (document: CapabilityDocumentSnapshot): document is ExistingDocument =>
  document.current !== null

const createNotFoundError = (documentId: string, version: string): CapabilityError =>
  new CapabilityError(
    'NOT_FOUND',
    `There is no document "${clipText(documentId, 120)}" in "${version}". It may exist in another version. Find it with studio_find_documents.`,
  )

/**
 * The document in the requested version. It exists in some version, but `current` is `null` when
 * the editor has nothing to show for this one.
 *
 * @internal
 */
export const resolveDocument = async (
  {documents, getStudioState}: ResolveRuntime,
  {documentId, version, signal}: DocumentRequest,
): Promise<CapabilityDocumentSnapshot> => {
  assertVersion(getStudioState(), version)
  const document = await documents.resolve({documentId, version}, {access: 'read', signal})
  if (!document.current && !document.draft && !document.published) {
    throw createNotFoundError(document.id, document.version)
  }
  // Refuses types that the schema does not have, or that hold secrets
  getDocumentType(getStudioState(), document.type)
  return document
}

/**
 * The document with content. What the user has selected is only a default, so without an explicit
 * version it falls back to the draft, then to the published document.
 *
 * @internal
 */
export const resolveExistingDocument = async (
  runtime: ResolveRuntime,
  {documentId, version, signal}: DocumentRequest,
): Promise<ExistingDocument> => {
  const document = await resolveDocument(runtime, {documentId, version, signal})
  if (hasContent(document)) return document
  if (version !== undefined || documentId !== document.id) {
    throw createNotFoundError(document.id, document.version)
  }

  const fallback = await resolveDocument(runtime, {
    documentId,
    version: document.draft ? 'drafts' : 'published',
    signal,
  })
  if (hasContent(fallback)) return fallback
  throw createNotFoundError(documentId, fallback.version)
}
