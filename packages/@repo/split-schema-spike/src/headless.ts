import {Schema as SchemaBuilder} from '@sanity/schema'
import {builtinTypes, groupProblems, validateSchema} from '@sanity/schema/_internal'
import {type Path, type SanityDocument, type Schema} from '@sanity/types'
import {
  type DocumentValidationMarker,
  type DocumentValidationResult,
  validateDocument,
  type ValidationClient,
  validationMarkerCodes,
} from '@sanity/validation'
import {inferFromSchema} from '@sanity/validation/_internal'

import {type Model} from './model'

/** `pending` while a check for `rev` could not settle, otherwise `valid` or `invalid` */
export type ValidationStampStatus = 'pending' | 'valid' | 'invalid'

/** Tier 1: small enough to project into every row of a document list or release */
export interface ValidationStamp {
  rev: string
  status: ValidationStampStatus
  errors: number
  warnings: number
  pending: number
  /** Checks that cannot run on the server. Always 0 here: nothing in a model reads `currentUser`. */
  skipped: number
  checkedAt: string
}

export type ValidationFindingLevel = 'error' | 'warning' | 'info'

/** Tier 2: one result at a path */
export interface ValidationFinding {
  path: Path
  /** The marker code, such as `value.required`, or a custom validator's own */
  rule: string
  level: ValidationFindingLevel
  message: string
}

/** Tier 2: what the document editor needs to place results on fields for one revision */
export interface ValidationFindings {
  rev: string
  findings: ValidationFinding[]
  /** Paths of checks that could not settle, such as an external service that failed */
  pending: {path: Path}[]
}

export interface ValidationEvaluation {
  stamp: ValidationStamp
  findings: ValidationFindings
}

export class ModelSchemaError extends Error {
  override readonly name = 'ModelSchemaError'
  constructor(
    modelName: string,
    readonly problems: string[],
  ) {
    super(
      `The model "${modelName}" does not compile:\n${problems.map((p) => `  - ${p}`).join('\n')}`,
    )
  }
}

let builtinSchema: Schema | undefined

function getBuiltinSchema(): Schema {
  if (!builtinSchema) {
    builtinSchema = SchemaBuilder.compile({name: 'builtin', types: builtinTypes}) as Schema
    inferFromSchema(builtinSchema)
  }
  return builtinSchema
}

/**
 * Compiles the model the way the Studio compiles its schema, so that the same rules run on both
 * sides. The Studio skips a schema with errors and shows them; headlessly they throw.
 */
export function compileModel(model: Model): Schema {
  const types = [...model.types, ...model.external]
  const problems = groupProblems(validateSchema(types).getTypes()).flatMap((group) =>
    group.problems
      .filter((problem) => problem.severity === 'error')
      .map((problem) => {
        const at = group.path
          .map((segment) =>
            segment.kind === 'type' ? (segment.name ?? segment.type) : segment.name,
          )
          .join('.')
        return `${at}: ${problem.message}`
      }),
  )
  if (problems.length > 0) throw new ModelSchemaError(model.name, problems)

  const compiled = SchemaBuilder.compile({name: model.name, types, parent: getBuiltinSchema()})
  return inferFromSchema(compiled as Schema)
}

function isPending(marker: DocumentValidationMarker): boolean {
  return marker.code === validationMarkerCodes.validationException
}

/** Turns a validation result into the Tier 1 stamp and Tier 2 findings for one revision */
export function toEvaluation(
  rev: string,
  result: DocumentValidationResult,
  checkedAt: string,
): ValidationEvaluation {
  const findings: ValidationFinding[] = []
  const pending: {path: Path}[] = []
  for (const marker of result.markers) {
    if (isPending(marker)) {
      pending.push({path: marker.path})
      continue
    }
    findings.push({
      path: marker.path,
      rule: marker.code,
      level: marker.level,
      message: marker.message,
    })
  }
  // An incomplete run without an exception marker still has a check that did not settle
  if (!result.complete && pending.length === 0) pending.push({path: []})

  const errors = findings.filter((finding) => finding.level === 'error').length
  const warnings = findings.filter((finding) => finding.level === 'warning').length
  const status: ValidationStampStatus =
    errors > 0 ? 'invalid' : pending.length > 0 ? 'pending' : 'valid'

  return {
    stamp: {rev, status, errors, warnings, pending: pending.length, skipped: 0, checkedAt},
    findings: {rev, findings, pending},
  }
}

export interface HeadlessValidateOptions {
  /** Runs custom rules, async GROQ checks and reference checks. Without one they are skipped. */
  client?: ValidationClient
  signal?: AbortSignal
  /** The time recorded in the stamp */
  now?: () => Date
}

export interface HeadlessValidator {
  readonly modelName: string
  readonly schema: Schema
  /** The raw result, for comparing markers with the Studio */
  validate: (
    document: SanityDocument,
    options?: HeadlessValidateOptions,
  ) => Promise<DocumentValidationResult>
  /** The Tier 1 stamp and Tier 2 findings for the document's revision */
  evaluate: (
    document: SanityDocument,
    options?: HeadlessValidateOptions,
  ) => Promise<ValidationEvaluation>
}

/** A validator for the model that needs no Studio, React or DOM */
export function createHeadlessValidator(model: Model): HeadlessValidator {
  const schema = compileModel(model)

  function validate(document: SanityDocument, options: HeadlessValidateOptions = {}) {
    const {client, signal} = options
    return client
      ? validateDocument({document, schema, client, signal, currentUser: null})
      : validateDocument({document, schema, signal, currentUser: null})
  }

  return {
    modelName: model.name,
    schema,
    validate,
    async evaluate(document, options = {}) {
      const result = await validate(document, options)
      const checkedAt = (options.now?.() ?? new Date()).toISOString()
      return toEvaluation(document._rev, result, checkedAt)
    },
  }
}
