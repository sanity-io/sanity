/**
 * The shared validation bundle: the schema's rules and the validation engine, with no Studio UI.
 * The Studio's worker and every Function import this module, so they all validate a document the
 * same way and report results in the same Tier 1 and Tier 2 shapes.
 */
import {createServerValidator} from '../../../packages/@sanity/validation/src/serverValidation/createServerValidator'
import {SERVER_VALIDATED_TYPE_NAMES, serverValidatedTypes} from './schemaTypes'

export {
  createDocumentValidationStamp,
  createValidationStampDocument,
  evaluatePublishGuard,
  getDocumentValidationStamp,
  getServerValidationState,
  getValidationStampId,
  isValidationStampDocument,
  summarizeValidationStamps,
  VALIDATION_FINDINGS_PROJECTION,
} from '../../../packages/@sanity/validation/src/serverValidation/stamps'
export {
  type ValidationEvaluation,
  type ValidationStamp,
  type ValidationStampDocument,
  VALIDATION_STAMP_TYPE,
} from '../../../packages/@sanity/validation/src/serverValidation/types'
export {serveValidationWorker} from '../../../packages/@sanity/validation/src/serverValidation/worker'
export {SERVER_VALIDATED_TYPE_NAMES}

export const validator = createServerValidator({types: serverValidatedTypes})
