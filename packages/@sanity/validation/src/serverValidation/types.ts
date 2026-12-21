import {type Path} from '@sanity/types'

/** @internal */
export const VALIDATION_STAMP_TYPE = 'sanity.validationStamp'

/**
 * `pending` while an async check for `rev` has not settled, otherwise `valid` or `invalid`. Errors
 * from the checks that already ran make the stamp `invalid` while others are still pending.
 *
 * @internal
 */
export type ValidationStampStatus = 'pending' | 'valid' | 'invalid'

/**
 * Tier 1: the validation result of one revision of a document, small enough to project into every
 * row of a document list or release.
 *
 * @internal
 */
export interface ValidationStamp {
  /** The `_rev` of the document this result is for. A stamp for any other `_rev` is stale. */
  rev: string
  status: ValidationStampStatus
  errors: number
  warnings: number
  /** Async checks that have not settled for `rev`. */
  pending: number
  /** Checks that cannot run on the server, such as those reading `currentUser`. They never block. */
  skipped: number
  checkedAt: string
}

/** @internal */
export type ValidationFindingLevel = 'error' | 'warning' | 'info'

/**
 * Tier 2: one validation result at a path.
 *
 * @internal
 */
export interface ValidationFinding {
  path: Path
  /** The marker code of the rule, such as `value.required`, or a custom validator's own code. */
  rule: string
  level: ValidationFindingLevel
  message: string
}

/**
 * Tier 2: everything the document editor needs to place results on fields for one revision.
 *
 * @internal
 */
export interface ValidationFindings {
  rev: string
  findings: ValidationFinding[]
  /** Paths of checks that have not settled for `rev`. */
  pending: {path: Path}[]
}

/**
 * The result of one validation run. A run without a client leaves the checks that need one pending.
 *
 * @internal
 */
export interface ValidationEvaluation {
  stamp: ValidationStamp
  findings: ValidationFindings
}

/**
 * The side document stored for a validated document, one per document id. Tier 1 projects its
 * stamp fields, Tier 2 reads `findings` and `pendingChecks`.
 *
 * @internal
 */
export interface ValidationStampDocument extends ValidationStamp {
  _id: string
  _type: typeof VALIDATION_STAMP_TYPE
  documentId: string
  findings: ValidationFinding[]
  pendingChecks: {path: Path}[]
}

/**
 * Whether a document may be published, derived from its `_rev` and its stamp:
 *
 * - `unverified`: no stamp exists yet.
 * - `stale`: the stamp is for another `_rev`.
 * - `pending`, `valid`, `invalid`: the stamp's status, for the current `_rev`.
 *
 * @internal
 */
export type ServerValidationState = 'unverified' | 'stale' | ValidationStampStatus
