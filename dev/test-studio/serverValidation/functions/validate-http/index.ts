import {type SanityClient} from '@sanity/client'

import {validateOnDemand} from '../../../../../packages/@sanity/validation/src/serverValidation/validateOnDemand'
import {
  getServerValidationState,
  SERVER_VALIDATED_TYPE_NAMES,
  summarizeValidationStamps,
  validator,
  VALIDATION_FINDINGS_PROJECTION,
  type ValidationStamp,
} from '../../bundle'

/**
 * Tier 1 for every validated document in a release, in one query. Documents of other types never
 * get a stamp, so they take no part in the release's status.
 */
export const RELEASE_STATUS_QUERY = `*[sanity::partOfRelease($releaseId) && _type in $types]{_id, _rev, _type, _stamp}`

/** Tier 2 for one document. */
export const DOCUMENT_FINDINGS_QUERY = `*[_id == $documentId][0]{_id, _rev, _stamp, ${VALIDATION_FINDINGS_PROJECTION}}`

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {'content-type': 'application/json'},
  })
}

/**
 * `/validate`:
 *
 * - `POST {documents}` validates documents on demand, like the `validate-on-demand` Function.
 * - `GET ?releaseId=` returns Tier 1 for a release: whether it can be published, and why not.
 * - `GET ?documentId=` returns Tier 2 for a document: its findings at their paths.
 */
export async function handleValidateRequest(
  request: Request,
  {client}: {client: SanityClient},
): Promise<Response> {
  const url = new URL(request.url)
  if (url.pathname !== '/validate') return json({error: 'Not found'}, 404)

  if (request.method === 'POST') {
    const response = await validateOnDemand(await request.json(), {
      client,
      validator,
      schemaVersion: 'local',
      signal: request.signal,
    })
    return json(response)
  }

  if (request.method !== 'GET') return json({error: 'Method not allowed'}, 405)

  const releaseId = url.searchParams.get('releaseId')
  if (releaseId) {
    const documents = await client.fetch<
      {_id: string; _rev: string; _type: string; _stamp: ValidationStamp | null}[]
    >(
      RELEASE_STATUS_QUERY,
      {releaseId, types: SERVER_VALIDATED_TYPE_NAMES},
      {signal: request.signal, perspective: 'raw'},
    )
    return json({
      releaseId,
      summary: summarizeValidationStamps(documents),
      documents: documents.map((document) => ({
        ...document,
        state: getServerValidationState(document._rev, document._stamp),
      })),
    })
  }

  const documentId = url.searchParams.get('documentId')
  if (documentId) {
    const document = await client.fetch<{
      _id: string
      _rev: string
      _stamp: ValidationStamp | null
      _findings: {rev: string; findings: unknown[]; pending: unknown[]} | null
    } | null>(DOCUMENT_FINDINGS_QUERY, {documentId}, {signal: request.signal})
    if (!document) return json({error: 'Document not found'}, 404)
    const state = getServerValidationState(document._rev, document._stamp)
    return json({
      documentId,
      rev: document._rev,
      state,
      // Findings for another revision would point at content that has changed since.
      findings: state === 'stale' ? null : document._findings,
    })
  }

  return json({error: 'Expected releaseId or documentId'}, 400)
}
