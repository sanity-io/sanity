import {type Path} from '@sanity/types'

import {type ValidationFindingLevel} from './types'

/**
 * A stored document, read at the exact ID given (`drafts.` and `versions.` IDs are not resolved for
 * you), or a value that does not have to exist.
 *
 * @beta
 */
export type OnDemandDocument = {id: string} | {value: Record<string, unknown>}

/** @beta */
export interface OnDemandValidationRequest {
  documents: OnDemandDocument[]
  /** Fails the request unless the deployed rules have this version. */
  schemaVersion?: string
  /**
   * Whether to run the deferred checks: the custom validators in the schema. `run` by default. With
   * `skip` they are `notChecked`, and a document's `status` only covers its declared rules.
   */
  deferred?: 'skip' | 'run'
}

/**
 * `failed` means that a check could not run to the end: the document does not exist, its type is
 * unknown, or a validator threw.
 *
 * @beta
 */
export type OnDemandValidationStatus = 'valid' | 'invalid' | 'failed'

/** @beta */
export interface OnDemandValidationFinding {
  /** An empty path means the document as a whole. */
  path: Path
  level: ValidationFindingLevel
  code: string
  details?: Record<string, unknown>
  message: string
}

/** @beta */
export interface OnDemandValidationCheckInfo {
  kind: 'validation'
  /**
   * `sanity.schemaRules` for the shape and every declared rule. A custom validator is named after
   * where it is declared, such as `article.body#2` for the second one on `article.body`.
   * Array items share a name, such as `article.tags[]#1`, or `article.blocks[hero].title#1` when
   * the array accepts several types.
   */
  name: string
  mode: 'inline' | 'deferred'
  /** The version of the deployed rules. Checks do not have versions of their own. */
  version: string
}

/** @beta */
export interface OnDemandValidationResultStamp {
  documentId: string | null
  revision?: string
  check: OnDemandValidationCheckInfo
  schemaVersion: string
  outcome: OnDemandValidationStatus
  /** Why the outcome is `failed`. */
  failure: {message: string} | null
  findings: OnDemandValidationFinding[]
  createdAt: string
}

/** @beta */
export interface OnDemandValidationCheck {
  status: OnDemandValidationStatus | 'notChecked'
  check: OnDemandValidationCheckInfo
  /** Left out when the check did not run. */
  stamp?: OnDemandValidationResultStamp
}

/** @beta */
export interface OnDemandValidationResult {
  /** `null` for a `value`. */
  documentId: string | null
  /** The `_rev` that was checked. Left out for a `value`, and for a document that does not exist. */
  revision?: string
  /** `invalid` if any check is, otherwise `failed` if any check is, otherwise `valid`. */
  status: OnDemandValidationStatus
  checks: OnDemandValidationCheck[]
}

/** @beta */
export interface OnDemandValidationResponse {
  schemaVersion: string
  /** In the order of `documents` in the request. */
  results: OnDemandValidationResult[]
}
