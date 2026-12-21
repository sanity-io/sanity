import {type SanityClient} from '@sanity/client'

import {
  evaluatePublishGuard,
  getValidationStampId,
  isValidationStampDocument,
  SERVER_VALIDATED_TYPE_NAMES,
  summarizeValidationStamps,
  type ValidationStamp,
} from '../../bundle'
import {RELEASE_STATUS_QUERY} from '../validate-http'

/** The part of a workflow effect handler's context these handlers use. */
export interface EffectContext {
  client: SanityClient
  log: (message: string) => void
}

/**
 * Publishes a draft only when its stamp says `valid` for the draft's exact `_rev`, and pins that
 * revision on the publish: an edit made after the check makes the publish fail instead of
 * publishing content the server has not validated.
 */
export async function publishDocumentIfValid(
  {documentId}: {documentId: string},
  {client, log}: EffectContext,
) {
  const [draft, stamp] = await Promise.all([
    client.getDocument(documentId),
    client.getDocument(getValidationStampId(documentId)),
  ])
  const verdict = evaluatePublishGuard(draft?._rev, isValidationStampDocument(stamp) ? stamp : null)
  if (!draft || !verdict.allowed) {
    const reason = verdict.allowed ? 'The draft does not exist' : verdict.message
    log(`${documentId}: not published. ${reason}`)
    return {outputs: {published: false, reason}}
  }

  await client.action({
    actionType: 'sanity.action.document.publish',
    draftId: documentId,
    publishedId: documentId.replace(/^drafts\./, ''),
    ifDraftRevisionId: draft._rev,
  })
  log(`${documentId}@${draft._rev}: published`)
  return {outputs: {published: true, rev: draft._rev}}
}

/** Publishes a release only when every document in it is stamped `valid` for its `_rev`. */
export async function publishReleaseIfValid(
  {releaseId}: {releaseId: string},
  {client, log}: EffectContext,
) {
  const documents = await client.fetch<{_rev: string; _stamp: ValidationStamp | null}[]>(
    RELEASE_STATUS_QUERY,
    {releaseId, types: SERVER_VALIDATED_TYPE_NAMES},
  )
  const summary = summarizeValidationStamps(documents)
  if (!summary.canPublish) {
    log(`${releaseId}: not published. ${JSON.stringify(summary.states)}`)
    return {outputs: {published: false, summary}}
  }

  await client.releases.publish({releaseId})
  log(`${releaseId}: published`)
  return {outputs: {published: true}}
}

/** The handlers a generated workflow runtime registers, by effect name. */
export const effects = {publishDocumentIfValid, publishReleaseIfValid}
