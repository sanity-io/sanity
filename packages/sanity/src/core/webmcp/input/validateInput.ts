import {type RuleSpec, type ValidationMarker} from '@sanity/types'
import {validationMarkerCodes} from '@sanity/validation'
import {validateItem, type ValidationScheduling} from '@sanity/validation/_internal'
import {BehaviorSubject, firstValueFrom, from, fromEvent, map, merge, NEVER, timeout} from 'rxjs'

import {resolveConditionalProperty} from '../../form/store/conditional-property/resolveConditionalProperty'
import {RESOLVE_INITIAL_VALUE_TIMEOUT_MS, resolveValue} from '../../templates/resolve'
import {isRecord} from '../../util/isRecord'
import {type CapabilityInputField, type InputValidationResult, type WebMcpRuntime} from '../types'
import {
  type CompiledInput,
  type CompiledInputField,
  compileInputFields,
  isEmptyValue,
} from './compileInputFields'
import {describeOptions} from './describeOptions'

/** @internal */
export type InputIssue = Extract<InputValidationResult, {isValid: false}>['issues'][number]
type InputValues = Record<string, unknown>
type Workspace = ReturnType<WebMcpRuntime['getStudioState']>['workspace']

/** Studio messages that say what is wrong but not what would be right. */
const RULES_TO_EXPLAIN: Partial<Record<string, RuleSpec['flag']>> = {
  [validationMarkerCodes.valueNotAllowed]: 'valid',
  [validationMarkerCodes.stringRegexMatch]: 'regex',
  [validationMarkerCodes.stringRegexMismatch]: 'regex',
  [validationMarkerCodes.stringUrlInvalid]: 'uri',
  [validationMarkerCodes.stringUrlNotAbsolute]: 'uri',
  [validationMarkerCodes.stringUrlNotRelative]: 'uri',
  [validationMarkerCodes.stringUrlSchemeNotAllowed]: 'uri',
}

/** Studio lets an empty string pass these rules, but their description says it is not valid. */
const RULES_FOR_NON_EMPTY: ReadonlySet<RuleSpec['flag']> = new Set(['min', 'uri', 'email'])

const invalid = (issues: InputIssue[]): InputValidationResult => ({isValid: false, issues})

const describeJsonType = (value: unknown): string => {
  if (Array.isArray(value)) return 'array'
  return typeof value
}

const checkUnknownFields = (values: InputValues, {fields}: CompiledInput): InputIssue[] => {
  const names = [...fields.keys()].map((name) => `"${name}"`).join(', ')
  const help = names ? `Use only ${names}.` : 'There are no input fields.'
  return Object.keys(values)
    .filter((name) => !fields.has(name))
    .map((name) => ({field: name, message: `Unknown field. Remove it. ${help}`}))
}

const checkValue = (field: CompiledInputField, value: unknown): string | null => {
  const {name, kind, isRequired, constraints} = field
  const remedy = isRequired
    ? `Provide ${kind.label}.`
    : `Leave "${name}" out if there is no value, or provide ${kind.label}.`

  if (value === null) return `Must not be null. ${remedy}`
  if (!kind.isValid(value)) {
    const actual = describeJsonType(value)
    const isOtherType = actual !== kind.schema.type
    return `Must be ${kind.label}${isOtherType ? `, but the value is of type ${actual}` : ''}.`
  }
  if (
    value === '' &&
    !isRequired &&
    constraints.some(
      ({flag, isEnforced, keywords}) =>
        isEnforced && RULES_FOR_NON_EMPTY.has(flag) && keywords?.minLength !== 0,
    )
  ) {
    return `Must not be empty. ${remedy}`
  }
  return null
}

const checkValues = (values: InputValues, {fields}: CompiledInput): InputIssue[] =>
  [...fields.values()].flatMap((field) => {
    if (!Object.hasOwn(values, field.name)) return []
    const message = checkValue(field, values[field.name])
    return message ? [{field: field.name, message}] : []
  })

/** A resolver may never settle, for example when its request is stuck. */
const settleInTime = <T>(promise: Promise<T>, signal: AbortSignal | undefined): Promise<T> => {
  const aborted$ = signal
    ? fromEvent(signal, 'abort').pipe(
        map((): never => {
          throw signal.reason
        }),
      )
    : NEVER
  return firstValueFrom(
    merge(from(promise), aborted$).pipe(timeout(RESOLVE_INITIAL_VALUE_TIMEOUT_MS)),
  )
}

/**
 * The initial values of the fields that `values` leaves out. Rejects only when `signal` aborts.
 *
 * @internal
 */
export const resolveDefaults = async (
  values: InputValues,
  {fields}: CompiledInput,
  workspace: Workspace,
  signal: AbortSignal | undefined,
): Promise<{defaults: InputValues; issues: InputIssue[]}> => {
  const {projectId, dataset, schema, currentUser, getClient} = workspace
  const defaults: InputValues = {}
  const issues: InputIssue[] = []

  await Promise.all(
    [...fields.values()]
      .filter(({name}) => !Object.hasOwn(values, name))
      .map(async ({name, definition, kind}) => {
        try {
          const context = {projectId, dataset, schema, currentUser, getClient}
          const value: unknown = await settleInTime(
            resolveValue(definition.initialValue, {}, context),
            signal,
          )
          if (isEmptyValue(value)) return
          if (!kind.isValid(value)) throw new Error('The initial value has the wrong type')
          defaults[name] = value
        } catch (error) {
          signal?.throwIfAborted()
          console.error(`The initial value of input field "${name}" could not be used`, error)
          issues.push({
            field: name,
            message: `The default could not be worked out. Provide ${kind.label}.`,
          })
        }
      }),
  )
  return {defaults, issues}
}

const checkReadOnly = (
  provided: InputValues,
  input: InputValues,
  {fields}: CompiledInput,
  {currentUser}: Workspace,
): InputIssue[] =>
  [...fields.values()].flatMap(({name, definition}) => {
    if (!Object.hasOwn(provided, name)) return []
    try {
      const isReadOnly = resolveConditionalProperty(definition.readOnly, {
        parent: input,
        value: input[name],
        currentUser,
        path: [name],
      })
      return isReadOnly ? [{field: name, message: `Read-only. Leave "${name}" out.`}] : []
    } catch (error) {
      console.error(`The "readOnly" function of input field "${name}" failed`, error)
      return [
        {
          field: name,
          message: `Could not check whether this field is read-only. Leave "${name}" out.`,
        },
      ]
    }
  })

const explainMarker = (code: string | undefined, field: CompiledInputField): string => {
  if (code === validationMarkerCodes.valueRequired) return `Provide ${field.kind.label}.`
  if (code === validationMarkerCodes.validationException) {
    return 'The rule itself failed, so another value may not help.'
  }

  const flag = code && RULES_TO_EXPLAIN[code]
  if (!flag) return ''
  const expected = field.constraints
    .filter((constraint) => constraint.flag === flag && constraint.isEnforced)
    .map(({text}) => text)
  if (expected.length > 0) return `Expected: ${expected.join('; ')}.`
  if (flag !== 'valid') return ''
  const options = describeOptions(field.definition, {isEnumListed: false})
  return options && `${options}.`
}

const toIssue = (marker: ValidationMarker, {fields}: CompiledInput): InputIssue => {
  const name = String(marker.path[0] ?? '')
  const field = fields.get(name)
  const message = /[.!?]$/.test(marker.message) ? marker.message : `${marker.message}.`
  const explanation = field ? explainMarker(marker.code, field) : ''
  return {field: name, message: explanation ? `${message} ${explanation}` : message}
}

const checkRules = async (
  input: InputValues,
  compiled: CompiledInput,
  {schema, currentUser, i18n, getClient}: Workspace,
  signal: AbortSignal | undefined,
): Promise<InputIssue[]> => {
  if (!compiled.type) return []

  await i18n.loadNamespaces(['validation'])
  const markers = await validateItem({
    value: input,
    type: compiled.type,
    schema,
    path: [],
    parent: undefined,
    document: undefined,
    getDocumentExists: undefined,
    environment: 'studio',
    currentUser,
    i18n,
    getClient,
    signal,
    scheduling: new BehaviorSubject<ValidationScheduling>('immediate'),
  })
  return markers
    .filter((marker) => marker.level === 'error')
    .map((marker) => toIssue(marker, compiled))
}

/**
 * Validates input against its fields with the Studio's own validation, and fills in initial values
 * for fields that were left out. Only problems of level `error` make the input invalid.
 *
 * Unknown fields, `null` and values of another type are rejected rather than dropped or converted.
 * A field that is `undefined` counts as left out. Rejects only when `signal` aborts or when the
 * fields themselves are not valid.
 *
 * @internal
 */
export const validateInput = async (
  runtime: WebMcpRuntime,
  fields: readonly CapabilityInputField[],
  input: Record<string, unknown>,
  {signal}: {signal?: AbortSignal} = {},
): Promise<InputValidationResult> => {
  signal?.throwIfAborted()
  if (!isRecord(input)) {
    return invalid([{field: '', message: 'The input must be an object with a key per field.'}])
  }

  const compiled = compileInputFields(fields)
  const provided = Object.fromEntries(
    Object.entries(input).filter(([, value]) => value !== undefined),
  )
  // Rules may assume the type of their own field and its siblings, so they only run after this.
  const shapeIssues = [
    ...checkUnknownFields(provided, compiled),
    ...checkValues(provided, compiled),
  ]
  if (shapeIssues.length > 0) return invalid(shapeIssues)

  const {workspace} = runtime.getStudioState()
  const {defaults, issues: defaultIssues} = await resolveDefaults(
    provided,
    compiled,
    workspace,
    signal,
  )
  signal?.throwIfAborted()
  if (defaultIssues.length > 0) return invalid(defaultIssues)

  const complete = {...defaults, ...provided}
  const readOnlyIssues = checkReadOnly(provided, complete, compiled, workspace)
  if (readOnlyIssues.length > 0) return invalid(readOnlyIssues)

  try {
    const ruleIssues = await checkRules(complete, compiled, workspace, signal)
    return ruleIssues.length > 0 ? invalid(ruleIssues) : {isValid: true, input: complete}
  } catch (error) {
    signal?.throwIfAborted()
    // A custom rule that throws becomes an issue, but a `validation` function that throws does not.
    console.error('The validation rules of the input fields failed', error)
    return invalid([
      {field: '', message: 'The rules could not be checked, so another value may not help.'},
    ])
  }
}
