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

/**
 * Tier 1 as it is stored on the validated document itself, in its `_stamp` attribute. `details`
 * points to the document with the findings, so `_stamp.details->` reaches Tier 2 in GROQ. It is a
 * field of its own because the Content Lake allows no other keys next to a `_ref`, and it is weak
 * so that it never keeps either document from being deleted.
 *
 * @internal
 */
export interface DocumentValidationStamp extends ValidationStamp {
  details: {_type: 'reference'; _ref: string; _weak: true}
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
 * The side document stored for a validated document, one per document id. It holds Tier 2, and
 * repeats the stamp so that a reader can tell which revision the findings are for.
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
