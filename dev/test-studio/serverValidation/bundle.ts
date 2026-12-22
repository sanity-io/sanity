/**
 * The shared validation bundle: the validation engine and the rules outlined from the Studio's own
 * schema files, with no Studio UI. Needs `outlinedSchemaPlugin` to build.
 *
 * The Studio's worker and every Function import this module, so they all validate a document the
 * same way and report results in the same Tier 1 and Tier 2 shapes.
 */
import {createServerValidator} from '../../../packages/@sanity/validation/src/serverValidation/createServerValidator'
import {schemaTypes} from './schema/index.ts?sanity-validation-schema'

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

export const validator = createServerValidator({types: schemaTypes})

export const SERVER_VALIDATED_TYPE_NAMES = validator.typeNames
