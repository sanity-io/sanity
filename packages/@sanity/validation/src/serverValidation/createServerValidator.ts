import {type SanityClient} from '@sanity/client'
import {Schema as SchemaBuilder} from '@sanity/schema'
import {builtinTypes} from '@sanity/schema/_internal'
import {
  isKeyedObject,
  type Path,
  type SanityDocument,
  type Schema,
  type SchemaTypeDefinition,
  type ValidationMarker,
} from '@sanity/types'
import get from 'lodash-es/get.js'

import {ClientUnavailableError, CurrentUserUnavailableError} from '../clientUnavailable'
import {validationMarkerCodes} from '../codes'
import {type LocaleSource} from '../i18n/types'
import {inferFromSchema} from '../inferFromSchema'
import {type SkippedValidationCheck} from '../types'
import {
  evaluateDocumentInternal,
  resolveTypeForArrayItem,
  type ValidateDocumentInternalOptions,
  type ValidationClient,
} from '../validateDocument'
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
export interface ServerCheckOptions {
  client?: ValidationClient
  signal?: AbortSignal
  /** Whether to run the custom validators, or only to list the ones that apply. */
  customValidation?: boolean
}

/**
 * What one run found, by the check that found it.
 *
 * @internal
 */
export interface CheckedMarkers {
  /** From the shape and the declared rules. */
  declared: ValidationMarker[]
  /** Every custom validator that applies to the document. It has no markers if it did not run. */
  custom: {name: string; markers: ValidationMarker[] | undefined}[]
}

/** @internal */
export interface ServerValidator {
  schema: Schema
  /** The types the validator was created with, without the built-in ones. */
  typeNames: string[]
  validate(document: SanityDocument, options?: ServerValidateOptions): Promise<ValidationEvaluation>
  check(document: SanityDocument, options?: ServerCheckOptions): Promise<CheckedMarkers>
}

/** @internal */
export interface CreateServerValidatorOptions {
  types: SchemaTypeDefinition[]
  i18n?: LocaleSource
}

function throwClientUnavailable(): never {
  throw new ClientUnavailableError()
}

/**
 * Validators get this in place of `currentUser`. Validation can run apart from whoever wrote the
 * document, so a check that reads the user is reported as not server-evaluable instead of
 * running against a made-up user.
 */
const unavailableCurrentUser = new Proxy(
  {},
  {
    get(_target, property) {
      // A `then` lookup only asks whether the value is a promise.
      if (property === 'then') return undefined
      throw new CurrentUserUnavailableError()
    },
    has() {
      throw new CurrentUserUnavailableError()
    },
  },
)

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
 * Array items of one type run the same validators, so a name has no keys or indexes. It has the
 * item's type when the array accepts several, because each type has its own validators.
 */
function getCheckName(schema: Schema, document: SanityDocument, path: Path): string {
  let name = document._type
  let type = schema.get(document._type)
  let value: unknown = document

  for (const segment of path) {
    if (typeof segment === 'string') {
      name += `.${segment}`
      value = get(value, [segment])
      type =
        type?.jsonType === 'object'
          ? type.fields.find((field) => field.name === segment)?.type
          : undefined
      continue
    }

    const items: unknown[] = Array.isArray(value) ? value : []
    value =
      typeof segment === 'number'
        ? items[segment]
        : items.find(
            (item) => isKeyedObject(item) && isKeyedObject(segment) && item._key === segment._key,
          )
    const itemTypes = type?.jsonType === 'array' ? type.of : []
    type = resolveTypeForArrayItem(value, itemTypes)
    name += itemTypes.length > 1 && type ? `[${type.name}]` : '[]'
  }
  return name
}

/**
 * Names the custom validators as they start, which happens in the order they are declared, and
 * collects their markers.
 */
function createCustomCheckCollector(schema: Schema, document: SanityDocument) {
  const checks = new Map<string, {name: string; markers: ValidationMarker[] | undefined}>()
  const startedAtPath = new Map<string, number>()

  return {
    checks,
    onCustomCheck: (path: Path) => {
      const pathKey = JSON.stringify(path)
      const number = (startedAtPath.get(pathKey) ?? 0) + 1
      startedAtPath.set(pathKey, number)

      const name = `${getCheckName(schema, document, path)}#${number}`
      const check = checks.get(name) ?? {name, markers: undefined}
      checks.set(name, check)
      return (markers: ValidationMarker[]) => {
        check.markers = [...(check.markers ?? []), ...markers]
      }
    },
  }
}

function toNotEvaluableMarker({path}: SkippedValidationCheck): ValidationMarker {
  return {
    code: NOT_SERVER_EVALUABLE_RULE,
    path,
    level: 'info',
    message: 'This check reads the current user, so it does not run on the server',
  }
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

  async function evaluate(
    document: SanityDocument,
    options: ServerCheckOptions & Pick<ValidateDocumentInternalOptions, 'onCustomCheck'>,
  ) {
    const {client, signal, customValidation = true, onCustomCheck} = options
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
      // oxlint-disable-next-line typescript/no-unsafe-type-assertion -- every read of the proxy throws
      currentUser: unavailableCurrentUser as never,
      customValidation,
      signal,
      onSkippedCheck: (check) => skipped.push(check),
      onCustomCheck,
    })
    return {
      markers,
      pending: skipped.filter((check) => check.reason === 'client-unavailable'),
      notEvaluable: skipped.filter((check) => check.reason === 'current-user-unavailable'),
    }
  }

  return {
    schema,
    typeNames: types.map((type) => type.name),
    async validate(document, {client, signal, now = () => new Date()} = {}) {
      const {markers, pending, notEvaluable} = await evaluate(document, {client, signal})
      const findings: ValidationFinding[] = [
        ...markers,
        ...notEvaluable.map(toNotEvaluableMarker),
      ].map(({path, code, level, message}) => ({
        path,
        rule: code || validationMarkerCodes.validationFailed,
        level,
        message,
      }))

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
        findings: {rev, findings, pending: pending.map(({path}) => ({path}))},
      }
    },
    async check(document, {client, signal, customValidation} = {}) {
      const {checks, onCustomCheck} = createCustomCheckCollector(schema, document)
      const {markers, notEvaluable} = await evaluate(document, {
        client,
        signal,
        customValidation,
        onCustomCheck,
      })
      const custom = [...checks.values()]
      const customMarkers = new Set<unknown>(custom.flatMap((check) => check.markers ?? []))
      return {
        declared: [
          ...markers.filter((marker) => !customMarkers.has(marker)),
          ...notEvaluable.map(toNotEvaluableMarker),
        ],
        custom,
      }
    },
  }
}
