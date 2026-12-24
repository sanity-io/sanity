// oxlint-disable-next-line import/no-unassigned-import -- side effect: keeps ValidationContext module augmentations on the internal type surface
import './types'

export {getFallbackLocaleSource} from './i18n/fallback'
export {validationLocaleStrings} from './i18n/resources'
export type {LocaleSource} from './i18n/types'
export {inferFromSchema} from './inferFromSchema'
export {hasValidationContext, inferFromSchemaType} from './inferFromSchemaType'
export {Rule} from './Rule'
export {
  createServerValidator,
  type CreateServerValidatorOptions,
  NOT_SERVER_EVALUABLE_RULE,
  type ServerValidateOptions,
  type ServerValidator,
} from './serverValidation/createServerValidator'
export {
  createDocumentValidationStamp,
  createValidationStampDocument,
  evaluatePublishGuard,
  getDocumentValidationStamp,
  getServerValidationState,
  getValidationStampId,
  isValidationStampDocument,
  type PublishGuardVerdict,
  summarizeValidationStamps,
  VALIDATION_FINDINGS_PROJECTION,
  VALIDATION_STAMP_ID_PREFIX,
  type ValidationStampSummary,
} from './serverValidation/stamps'
export {
  type DocumentValidationStamp,
  type ServerValidationState,
  type ValidationEvaluation,
  type ValidationFinding,
  type ValidationFindingLevel,
  type ValidationFindings,
  type ValidationStamp,
  type ValidationStampDocument,
  VALIDATION_STAMP_TYPE,
  type ValidationStampStatus,
} from './serverValidation/types'
export {
  serveValidationWorker,
  type ValidationWorkerRequest,
  type ValidationWorkerResponse,
  type ValidationWorkerScope,
} from './serverValidation/worker'
export type {SkippedValidationCheck, ValidationContext} from './types'
export {accepts} from '@sanity/util/accepts'
export {convertToValidationMarker} from './util/convertToValidationMarker'
export {getTypeChain, normalizeValidationRules} from './util/normalizeValidationRules'
export {pathToString} from './util/pathToString'
export {typeString} from './util/typeString'
export {
  evaluateDocumentInternal,
  evaluateDocumentObservable,
  resolveTypeForArrayItem,
  validateDocumentInternal,
  type ValidationScheduling,
  type ValidateDocumentInternalOptions,
  type ValidateItemOptions,
  validateDocumentObservable,
  type ValidateDocumentObservableOptions,
  validateItem,
} from './validateDocument'
