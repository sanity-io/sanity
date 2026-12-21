import {type SanityClient} from '@sanity/client'
import {type SanityDocument} from '@sanity/types'

import {
  createValidationStampDocument,
  getValidationStampId,
  isValidationStampDocument,
  SERVER_VALIDATED_TYPE_NAMES,
  validator,
  type ValidationStamp,
  VALIDATION_STAMP_TYPE,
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

function isConflict(error: unknown): boolean {
  return (
    typeof error === 'object' && error !== null && 'statusCode' in error && error.statusCode === 409
  )
}

/**
 * Validates one revision of a document and stores the result as its stamp, in two writes:
 *
 * 1. The checks that need no client, stamped right away. The stamp is `pending` when the client
 *    checks have yet to run, so the Studio shows progress at once. It is written only while the
 *    revision is still the document's latest.
 * 2. The full result, written only over the stamp of step 1 (`ifRevisionId`). When a newer revision
 *    has stamped in between, the write fails and this result is dropped: the newest revision wins.
 *
 * Drafts are never blocked. The stamp only decides whether the revision may be published.
 */
export async function validateAndStamp(options: StampOptions): Promise<StampResult> {
  const result = await stampRevision(options)
  if (result.outcome !== 'superseded') return result
  return healStaleStamp(options)
}

async function stampRevision({
  client,
  document,
  signal,
  log = () => {},
}: StampOptions): Promise<StampResult> {
  if (document._type === VALIDATION_STAMP_TYPE) return {outcome: 'ignored'}
  if (!SERVER_VALIDATED_TYPE_NAMES.includes(document._type)) return {outcome: 'ignored'}

  const quick = await validator.validate(document, {signal})
  const current = await client.getDocument(document._id, {signal})
  if (current?._rev !== document._rev) {
    log(`${document._id}@${document._rev}: superseded by ${current?._rev ?? 'deletion'}`)
    return {outcome: 'superseded'}
  }

  const pendingStamp = await client.createOrReplace(
    createValidationStampDocument(document._id, quick),
  )
  log(`${document._id}@${document._rev}: ${quick.stamp.status} (pending ${quick.stamp.pending})`)
  // The write above replaces whatever stamp was there, including a newer revision's final one. When
  // a newer revision landed meanwhile, hand over to the heal, which stamps it again.
  const latest = await client.getDocument(document._id, {signal})
  if (latest?._rev !== document._rev) return {outcome: 'superseded'}
  if (quick.stamp.pending === 0) return {outcome: 'stamped', stamp: quick.stamp}

  const full = await validator.validate(document, {client, signal})
  const {_id, _type, ...fields} = createValidationStampDocument(document._id, full)
  try {
    await client.patch(_id).ifRevisionId(pendingStamp._rev).set(fields).commit()
  } catch (error) {
    if (!isConflict(error)) throw error
    log(`${document._id}@${document._rev}: a newer revision stamped first`)
    return {outcome: 'superseded'}
  }
  log(`${document._id}@${document._rev}: ${full.stamp.status}`)
  return {outcome: 'stamped', stamp: full.stamp}
}

/**
 * Checking the revision and writing its pending stamp are two requests, so an older revision can
 * overwrite a newer one's pending stamp between them, and the newer result is then dropped. When
 * that leaves the latest revision without its stamp, validate it again, once.
 */
async function healStaleStamp(options: StampOptions): Promise<StampResult> {
  const {client, document, signal} = options
  const [current, stamp] = await Promise.all([
    client.getDocument(document._id, {signal}),
    client.getDocument(getValidationStampId(document._id), {signal}),
  ])
  if (!current) return {outcome: 'superseded'}
  if (isValidationStampDocument(stamp) && stamp.rev === current._rev) return {outcome: 'superseded'}
  return stampRevision({...options, document: current})
}
