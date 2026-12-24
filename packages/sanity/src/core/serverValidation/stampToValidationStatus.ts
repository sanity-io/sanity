import {type SanityDocument, type ValidationMarker} from '@sanity/types'
import {getServerValidationState, type ValidationStamp} from '@sanity/validation/_internal'

import {type ValidationStatus} from '../validation'
import {SERVER_VALIDATION_PENDING_CODE} from './reconcileValidationStatus'

function repeat(count: number, marker: ValidationMarker): ValidationMarker[] {
  return Array.from({length: count}, () => marker)
}

/**
 * The validation status of a document in a list, from its Tier 1 stamp alone. Tier 1 has counts but
 * no paths, so its markers sit on the document root: the editor shows where they are.
 *
 * @internal
 */
export function stampToValidationStatus(
  document: Pick<SanityDocument, '_rev'>,
  stamp: ValidationStamp | null | undefined,
): ValidationStatus & {hasError: boolean} {
  const state = getServerValidationState(document._rev, stamp)
  const revision = document._rev

  if (!stamp || state === 'unverified' || state === 'stale') {
    return {
      validation: [
        {
          path: [],
          code: SERVER_VALIDATION_PENDING_CODE,
          level: 'info',
          message: 'Waiting for the server to validate this revision',
        },
      ],
      isValidating: true,
      revision,
      hasError: false,
    }
  }

  return {
    validation: [
      ...repeat(stamp.errors, {path: [], level: 'error', message: 'Validation error'}),
      ...repeat(stamp.warnings, {path: [], level: 'warning', message: 'Validation warning'}),
      ...repeat(stamp.pending, {
        path: [],
        code: SERVER_VALIDATION_PENDING_CODE,
        level: 'info',
        message: 'A check is still running on the server',
      }),
    ],
    isValidating: stamp.pending > 0,
    revision,
    hasError: stamp.errors > 0,
  }
}
