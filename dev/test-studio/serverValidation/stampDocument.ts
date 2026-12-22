import {type SanityClient} from '@sanity/client'
import {type SanityDocument} from '@sanity/types'

import {
  createDocumentValidationStamp,
  createValidationStampDocument,
  getDocumentValidationStamp,
  SERVER_VALIDATED_TYPE_NAMES,
  type ValidationEvaluation,
  validator,
  type ValidationStamp,
} from './bundle'

export type StampResult =
  | {outcome: 'ignored'}
  | {outcome: 'superseded'}
  | {outcome: 'stamped'; stamp: ValidationStamp}

interface StampOptions {
  client: SanityClient
  document: SanityDocument
  signal?: AbortSignal
  log?: (message: string) => void
}

/** The document was edited (409) or deleted (404) since the revision the write expects. */
function isSuperseded(error: unknown): boolean {
  return (
    typeof error === 'object' &&
    error !== null &&
    'statusCode' in error &&
    (error.statusCode === 409 || error.statusCode === 404)
  )
}

/**
 * Writes `_stamp` on the document and its findings on the side document, in one transaction that
 * only goes through while the document is still at `expectedRev`.
 *
 * Writing to the document gives it a new `_rev`, which would make the stamp stale at once. That
 * `_rev` is the ID of the transaction, so the transaction gets an ID chosen up front, and the stamp
 * is for that `_rev`: the validated content plus the stamp itself. Any later edit makes it stale.
 */
async function writeStamp(
  {client, document, log = () => {}}: StampOptions,
  expectedRev: string,
  evaluation: ValidationEvaluation,
): Promise<ValidationStamp | null> {
  const rev = crypto.randomUUID()
  const stamp = {...evaluation.stamp, rev}
  try {
    await client
      .transaction()
      .createOrReplace(createValidationStampDocument(document._id, {...evaluation, stamp}))
      .patch(document._id, (patch) =>
        patch
          .ifRevisionId(expectedRev)
          .set({_stamp: createDocumentValidationStamp(document._id, stamp)}),
      )
      .transactionId(rev)
      .commit()
  } catch (error) {
    if (!isSuperseded(error)) throw error
    log(`${document._id}@${document._rev}: superseded, ${String(error)}`)
    return null
  }
  log(`${document._id}@${document._rev}: ${stamp.status} (pending ${stamp.pending})`)
  return stamp
}

/**
 * Validates one revision of a document and stamps it, in two writes:
 *
 * 1. The checks that need no client, stamped right away. The stamp is `pending` when the client
 *    checks have yet to run, so the Studio shows progress at once.
 * 2. The full result, once the client checks are done.
 *
 * When the document is edited in between, the next write fails and this result is dropped: the edit
 * has its own run. Drafts are never blocked. The stamp only decides whether the revision may be
 * published.
 */
export async function validateAndStamp(options: StampOptions): Promise<StampResult> {
  const {client, document, signal} = options
  if (!SERVER_VALIDATED_TYPE_NAMES.includes(document._type)) return {outcome: 'ignored'}
  // This revision is the write of a stamp. Validating it would write another one, without end.
  if (getDocumentValidationStamp(document)?.rev === document._rev) return {outcome: 'ignored'}

  const quick = await validator.validate(document, {signal})
  const quickStamp = await writeStamp(options, document._rev, quick)
  if (!quickStamp) return {outcome: 'superseded'}
  if (quickStamp.pending === 0) return {outcome: 'stamped', stamp: quickStamp}

  const full = await validator.validate(document, {client, signal})
  const fullStamp = await writeStamp(options, quickStamp.rev, full)
  return fullStamp ? {outcome: 'stamped', stamp: fullStamp} : {outcome: 'superseded'}
}
