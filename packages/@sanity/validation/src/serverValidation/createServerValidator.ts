import {type SanityClient} from '@sanity/client'
import {Schema as SchemaBuilder} from '@sanity/schema'
import {builtinTypes} from '@sanity/schema/_internal'
import {type SanityDocument, type Schema, type SchemaTypeDefinition} from '@sanity/types'

import {ClientUnavailableError, UNAVAILABLE_CURRENT_USER} from '../clientUnavailable'
import {type LocaleSource} from '../i18n/types'
import {inferFromSchema} from '../inferFromSchema'
import {type SkippedValidationCheck} from '../types'
import {evaluateDocumentInternal, type ValidationClient} from '../validateDocument'
import {
  type ValidationEvaluation,
  type ValidationFinding,
  type ValidationStampStatus,
} from './types'

/**
 * The rule of the finding recorded for a check that cannot run on the server.
 *
 * @internal
 */
export const NOT_SERVER_EVALUABLE_RULE = 'validation.not-server-evaluable'

/** @internal */
export interface ServerValidateOptions {
  /**
   * Runs the checks that need a client. Without one they stay pending, as in the Studio worker,
   * which leaves them to the server.
   */
  client?: ValidationClient
  signal?: AbortSignal
  /** The time recorded as `checkedAt`. */
  now?: () => Date
}

/** @internal */
export interface ServerValidator {
  schema: Schema
  validate(document: SanityDocument, options?: ServerValidateOptions): Promise<ValidationEvaluation>
}

/** @internal */
export interface CreateServerValidatorOptions {
  types: SchemaTypeDefinition[]
  i18n?: LocaleSource
}

function throwClientUnavailable(): never {
  throw new ClientUnavailableError()
}

let builtinSchema: Schema | undefined

function compileSchema(types: SchemaTypeDefinition[]): Schema {
  builtinSchema ??= inferFromSchema(SchemaBuilder.compile({name: 'builtin', types: builtinTypes}))
  return inferFromSchema(
    SchemaBuilder.compile({name: 'server-validation', parent: builtinSchema, types}),
  )
}

function getStatus(errors: number, pending: number): ValidationStampStatus {
  if (errors > 0) return 'invalid'
  return pending > 0 ? 'pending' : 'valid'
}

/**
 * Compiles a schema once and validates documents against it, without a Studio. The same validator
 * runs in the Studio's worker and in Functions, so both report results in one shape.
 *
 * @internal
 */
export function createServerValidator({
  types,
  i18n,
}: CreateServerValidatorOptions): ServerValidator {
  const schema = compileSchema(types)

  return {
    schema,
    async validate(document, {client, signal, now = () => new Date()} = {}) {
      const skipped: SkippedValidationCheck[] = []
      const {markers} = await evaluateDocumentInternal({
        document,
        schema,
        i18n,
        environment: 'cli',
        getClient: client
          ? // oxlint-disable-next-line typescript/no-unsafe-type-assertion -- runtime-compatible clients may come from another major
            ({apiVersion}) => client.withConfig({apiVersion}) as unknown as SanityClient
          : throwClientUnavailable,
        getDocumentExists: client ? undefined : throwClientUnavailable,
        validateReferenceTypes: Boolean(client),
        // oxlint-disable-next-line typescript/no-unsafe-type-assertion -- sentinel replaced with a throwing getter before user callbacks
        currentUser: UNAVAILABLE_CURRENT_USER as never,
        customValidation: true,
        signal,
        onSkippedCheck: (check) => skipped.push(check),
      })

      const findings: ValidationFinding[] = markers.map(({path, code, level, message}) => ({
        path,
        rule: code,
        level,
        message,
      }))
      const pending = skipped
        .filter((check) => check.reason === 'client-unavailable')
        .map(({path}) => ({path}))
      const notEvaluable = skipped.filter((check) => check.reason === 'current-user-unavailable')
      for (const {path} of notEvaluable) {
        findings.push({
          path,
          rule: NOT_SERVER_EVALUABLE_RULE,
          level: 'info',
          message: 'This check reads the current user, so it does not run on the server',
        })
      }

      const errors = findings.filter((finding) => finding.level === 'error').length
      const warnings = findings.filter((finding) => finding.level === 'warning').length
      const rev = document._rev

      return {
        stamp: {
          rev,
          status: getStatus(errors, pending.length),
          errors,
          warnings,
          pending: pending.length,
          skipped: notEvaluable.length,
          checkedAt: now().toISOString(),
        },
        findings: {rev, findings, pending},
      }
    },
  }
}
