import {type Path, type SanityDocument, type ValidationMarker} from '@sanity/types'
import {
  getServerValidationState,
  type ValidationEvaluation,
  type ValidationFinding,
  type ValidationStampDocument,
} from '@sanity/validation/_internal'

import {type ValidationStatus} from '../validation'

/** @internal */
export const SERVER_VALIDATION_PENDING_CODE = 'validation.server-pending'

function toMarker({path, rule, level, message}: ValidationFinding): ValidationMarker {
  return {path, code: rule, level, message}
}

function toPendingMarker({path}: {path: Path}): ValidationMarker {
  return {
    path,
    code: SERVER_VALIDATION_PENDING_CODE,
    level: 'info',
    message: 'This check runs on the server, which has not finished it yet',
  }
}

const awaitingServerMarker: ValidationMarker = {
  path: [],
  code: SERVER_VALIDATION_PENDING_CODE,
  level: 'info',
  message: 'Waiting for the server to validate this revision',
}

/**
 * Combines the worker's result for the edited document with the server's stamp:
 *
 * - The stamp is authoritative once it is for the document's `_rev` and the document has no edits
 *   the `_rev` does not cover yet. Its pending checks keep the document validating, so publishing
 *   waits for them.
 * - Until then, the worker's result is shown and the document stays validating, so publishing
 *   waits for the server to validate the revision.
 *
 * @internal
 */
export function reconcileValidationStatus({
  document,
  local,
  stamp,
  hasUncommittedEdits = false,
}: {
  document: SanityDocument | null | undefined
  local: ValidationEvaluation | undefined
  stamp: ValidationStampDocument | null | undefined
  /** The content changed while the `_rev` did not: the edit is buffered, so the stamp is for older content. */
  hasUncommittedEdits?: boolean
}): ValidationStatus {
  const revision = document?._rev
  if (!document?._type) return {validation: [], isValidating: false, revision}

  const state = getServerValidationState(revision, stamp)
  if (
    stamp &&
    !hasUncommittedEdits &&
    (state === 'valid' || state === 'invalid' || state === 'pending')
  ) {
    return {
      validation: [...stamp.findings.map(toMarker), ...stamp.pendingChecks.map(toPendingMarker)],
      isValidating: stamp.pendingChecks.length > 0,
      revision,
    }
  }

  return {
    validation: [
      ...(local?.findings.findings.map(toMarker) ?? []),
      ...(local?.findings.pending.map(toPendingMarker) ?? []),
      awaitingServerMarker,
    ],
    isValidating: true,
    revision,
  }
}
