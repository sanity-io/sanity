import {type SanityClient} from '@sanity/client'
import {type SanityDocument} from '@sanity/types'

import {type ServerValidator} from './createServerValidator'
import {
  createDocumentValidationStamp,
  createValidationStampDocument,
  getDocumentValidationStamp,
} from './stamps'
import {type ValidationEvaluation, type ValidationStamp} from './types'

/** @internal */
export type StampResult =
  | {outcome: 'ignored'}
  | {outcome: 'superseded'}
  | {outcome: 'stamped'; stamp: ValidationStamp}

interface StampOptions {
  client: SanityClient
  validator: ServerValidator
  document: SanityDocument
  signal?: AbortSignal
  log?: (message: string) => void
}

/**
 * The document was edited (409) or deleted (404) since the revision the write expects. Contention
 * with another transaction is a 409 too, but the revision may still be current: that is a failure
 * to retry, not a result to drop.
 */
function isSuperseded(error: unknown): boolean {
  if (typeof error !== 'object' || error === null || !('statusCode' in error)) return false
  if (error.statusCode === 404) return true
  return error.statusCode === 409 && getErrorType(error) !== 'transactionConflictError'
}

function getErrorType(error: object): unknown {
  const details = 'details' in error ? error.details : undefined
  return typeof details === 'object' && details !== null && 'type' in details
    ? details.type
    : undefined
}

/**
 * Writes `_stamp` on the document and its findings on the side document, in one transaction that
 * only goes through while the document is still at the validated `_rev`.
 *
 * Writing to the document gives it a new `_rev`, which would make the stamp stale at once. That
 * `_rev` is the ID of the transaction, so the transaction gets an ID chosen up front, and the stamp
 * is for that `_rev`: the validated content plus the stamp itself. Any later edit makes it stale.
 */
async function writeStamp(
  {client, document, log = () => {}}: StampOptions,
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
          .ifRevisionId(document._rev)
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
 * Validates one revision of a document and stamps it. Every call makes at most one write, and the
 * write is an event of its own:
 *
 * 1. For an edit, the checks that need no client run right away. The stamp is `pending` when client
 *    checks remain, so the Studio shows progress at once.
 * 2. For a `pending` stamp, all checks run, and the stamp gets the full result. Because this is a
 *    separate call, it can be retried: the document stays at the pending revision until it succeeds.
 *
 * A stamp without pending checks is ignored, which ends the chain. When the document is edited in
 * between, the write fails and the result is dropped: the edit has its own call. Drafts are never
 * blocked. The stamp only decides whether the revision may be published.
 *
 * @internal
 */
export async function validateAndStamp(options: StampOptions): Promise<StampResult> {
  const {client, validator, document, signal} = options
  if (!validator.typeNames.includes(document._type)) return {outcome: 'ignored'}
  const current = getDocumentValidationStamp(document)
  const isStamped = current?.rev === document._rev
  if (isStamped && current.pending === 0) return {outcome: 'ignored'}

  const evaluation = await validator.validate(document, {
    client: isStamped ? client : undefined,
    signal,
  })
  const stamp = await writeStamp(options, evaluation)
  return stamp ? {outcome: 'stamped', stamp} : {outcome: 'superseded'}
}
