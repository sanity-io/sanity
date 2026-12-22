import {
  type DocumentValidationStamp,
  type ServerValidationState,
  type ValidationEvaluation,
  type ValidationStamp,
  type ValidationStampDocument,
  VALIDATION_STAMP_TYPE,
} from './types'

/** @internal */
export const VALIDATION_STAMP_ID_PREFIX = 'validationStamp.'

/**
 * The Content Lake rejects `versions` anywhere but the first segment of an ID, so a release
 * version's stamp lives under `release.` instead. Every perspective gets its own tag segment, so
 * that no two documents share a stamp.
 *
 * @internal
 */
export function getValidationStampId(documentId: string): string {
  if (documentId.startsWith('versions.')) {
    return `${VALIDATION_STAMP_ID_PREFIX}release.${documentId.slice('versions.'.length)}`
  }
  if (documentId.startsWith('drafts.')) return `${VALIDATION_STAMP_ID_PREFIX}${documentId}`
  return `${VALIDATION_STAMP_ID_PREFIX}published.${documentId}`
}

/**
 * Projects Tier 2 onto each matched document as `_findings`. Tier 1 needs no projection of its own:
 * it is the document's `_stamp` attribute.
 *
 * @internal
 */
export const VALIDATION_FINDINGS_PROJECTION =
  '"_findings": _stamp.details->{rev, findings, "pending": pendingChecks}'

/** @internal */
export function createDocumentValidationStamp(
  documentId: string,
  stamp: ValidationStamp,
): DocumentValidationStamp {
  return {
    ...stamp,
    details: {_type: 'reference', _ref: getValidationStampId(documentId), _weak: true},
  }
}

/**
 * The stamp stored on a document. Copying a document copies its stamp, so compare its `rev` with
 * the document's `_rev`, as `getServerValidationState` does.
 *
 * @internal
 */
export function getDocumentValidationStamp(
  document: object | null | undefined,
): DocumentValidationStamp | null {
  const stamp = document && '_stamp' in document ? document._stamp : undefined
  return typeof stamp === 'object' && stamp !== null && 'rev' in stamp && 'status' in stamp
    ? (stamp as DocumentValidationStamp)
    : null
}

/** @internal */
export function isValidationStampDocument(value: unknown): value is ValidationStampDocument {
  return (
    typeof value === 'object' &&
    value !== null &&
    '_type' in value &&
    value._type === VALIDATION_STAMP_TYPE
  )
}

/** @internal */
export function getServerValidationState(
  documentRev: string | undefined,
  stamp: Pick<ValidationStamp, 'rev' | 'status'> | null | undefined,
): ServerValidationState {
  if (!stamp) return 'unverified'
  if (stamp.rev !== documentRev) return 'stale'
  return stamp.status
}

/** @internal */
export function createValidationStampDocument(
  documentId: string,
  {stamp, findings}: ValidationEvaluation,
): ValidationStampDocument {
  return {
    _id: getValidationStampId(documentId),
    _type: VALIDATION_STAMP_TYPE,
    documentId,
    ...stamp,
    findings: findings.findings,
    pendingChecks: findings.pending,
  }
}

/** @internal */
export type PublishGuardVerdict =
  | {allowed: true}
  | {allowed: false; state: Exclude<ServerValidationState, 'valid'>; message: string}

const denialMessages: Record<Exclude<ServerValidationState, 'valid'>, string> = {
  unverified: 'The server has not validated this document yet',
  stale: 'The server has not validated the latest revision of this document yet',
  pending: 'Validation checks are still running on the server',
  invalid: 'The document has validation errors',
}

/**
 * Publishing, on its own or in a release, is allowed only when the stamp says `valid` for the
 * exact `_rev` being published. Drafts are never blocked: this only gates publishing.
 *
 * @internal
 */
export function evaluatePublishGuard(
  documentRev: string | undefined,
  stamp: Pick<ValidationStamp, 'rev' | 'status'> | null | undefined,
): PublishGuardVerdict {
  const state = getServerValidationState(documentRev, stamp)
  if (state === 'valid') return {allowed: true}
  return {allowed: false, state, message: denialMessages[state]}
}

/** @internal */
export interface ValidationStampSummary {
  documents: number
  /** Documents in each state, so a list can say how many block publishing and why. */
  states: Record<ServerValidationState, number>
  /** Totals over the stamps for the current revisions. */
  errors: number
  warnings: number
  pending: number
  canPublish: boolean
}

/**
 * Summarises Tier 1 over a set of documents, such as a release, from one query.
 *
 * @internal
 */
export function summarizeValidationStamps(
  documents: {_rev?: string; _stamp?: ValidationStamp | null}[],
): ValidationStampSummary {
  const states: Record<ServerValidationState, number> = {
    unverified: 0,
    stale: 0,
    pending: 0,
    valid: 0,
    invalid: 0,
  }
  let errors = 0
  let warnings = 0
  let pending = 0
  for (const document of documents) {
    const state = getServerValidationState(document._rev, document._stamp)
    states[state]++
    if (document._stamp && state !== 'stale') {
      errors += document._stamp.errors
      warnings += document._stamp.warnings
      pending += document._stamp.pending
    }
  }
  return {
    documents: documents.length,
    states,
    errors,
    warnings,
    pending,
    canPublish: states.valid === documents.length,
  }
}
