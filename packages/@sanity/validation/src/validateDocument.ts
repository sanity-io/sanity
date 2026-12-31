/* oxlint-disable typescript/no-deprecated -- marker and Rule compatibility require legacy internals */
import {type SanityClient} from '@sanity/client'
import {type DocumentId, isVersionId} from '@sanity/id-utils'
import {markInternalValidator} from '@sanity/schema/_internal'
import {
  isKeyedObject,
  isTypedObject,
  type CurrentUser,
  type Rule,
  type SanityDocument,
  type Schema,
  type SchemaType,
  type ValidationMarker,
} from '@sanity/types'
import {createClientConcurrencyLimiter} from '@sanity/util/client'
import {ConcurrencyLimiter} from '@sanity/util/concurrency-limiter'
import {dequal as isEqual} from 'dequal/lite'
import flatten from 'lodash-es/flatten.js'
import {type BehaviorSubject, Observable} from 'rxjs'
import {map} from 'rxjs/operators'

import {ClientUnavailableError, CurrentUserUnavailableError} from './clientUnavailable'
import {type DocumentValidationMarker, validationMarkerCodes} from './codes'
import {getFallbackLocaleSource} from './i18n/fallback'
import {type LocaleSource, type ValidationLocaleSource} from './i18n/types'
import {resolveConditionalProperty} from './resolveConditionalProperty'
import {Rule as RuleClass} from './Rule'
import {
  type InternalValidationContext,
  type LocalReferenceTypeLookup,
  type SkippedValidationCheck,
  type ValidationContext,
} from './types'
import {createBatchedGetDocumentExists} from './util/createBatchedGetDocumentExists'
import {createBatchedGetDocumentType} from './util/createBatchedGetDocumentType'
import {getTypeChain, normalizeValidationRules} from './util/normalizeValidationRules'
import {createPace, createUnpacedPace, type Pace, type ValidationScheduling} from './util/pace'
import {typeString} from './util/typeString'
import {createReferenceResolver} from './util/withReleaseReferences'
import {unknownFieldsValidator} from './validators/unknownFieldsValidator'

// this is the number of requests allowed inflight at once. this is done to prevent
// the validation library from overwhelming our backend.
// NOTE: this was upped from 10 to prevent issues where many concurrency
// `client.fetch` requests would "clog" custom validators from finishing due to
// not enough concurrent requests being fulfilled
//
// NOTE: ensure to update the TSDoc and CLI help test if this is changed
const DEFAULT_MAX_FETCH_CONCURRENCY = 25

// NOTE: ensure to update the TSDoc and CLI help test if this is changed
const DEFAULT_MAX_CUSTOM_VALIDATION_CONCURRENCY = 5

const DEFAULT_VALIDATION_CLIENT_OPTIONS = {apiVersion: '2025-02-19'} as const

const isRecord = (maybeRecord: unknown): maybeRecord is Record<string, unknown> =>
  typeof maybeRecord === 'object' && maybeRecord !== null && !Array.isArray(maybeRecord)

/** Rejects on abort without waiting for work that does not observe the signal itself. */
function raceWithSignal<T>(promise: Promise<T>, signal?: AbortSignal): Promise<T> {
  if (!signal) return promise
  if (signal.aborted) return Promise.reject(signal.reason)

  return new Promise((resolve, reject) => {
    const onAbort = () => {
      signal.removeEventListener('abort', onAbort)
      reject(signal.reason)
    }
    signal.addEventListener('abort', onAbort, {once: true})
    void promise.then(
      (value) => {
        signal.removeEventListener('abort', onAbort)
        resolve(value)
      },
      (error) => {
        signal.removeEventListener('abort', onAbort)
        reject(error)
      },
    )
  })
}

function throwClientUnavailable(): never {
  throw new ClientUnavailableError()
}

/**
 * Recursively extracts all `_fieldRules` from a rule and its nested constraints.
 * This handles cases where `Rule.fields()` is used inside `Rule.all()` or `Rule.either()`.
 */
function extractFieldRulesFromRule(rule: Rule): NonNullable<Rule['_fieldRules']>[] {
  const results: NonNullable<Rule['_fieldRules']>[] = []

  // Add direct _fieldRules if present
  // oxlint-disable-next-line no-deprecated -- will fix in follow up PR
  if (rule._fieldRules) {
    // oxlint-disable-next-line no-deprecated -- will fix in follow up PR
    results.push(rule._fieldRules)
  }

  // Check for nested rules in 'all' or 'either' constraints
  // oxlint-disable-next-line no-deprecated -- will fix in follow up PR
  for (const ruleSpec of rule._rules) {
    if (ruleSpec.flag === 'all' || ruleSpec.flag === 'either') {
      const childRules = ruleSpec.constraint
      if (Array.isArray(childRules)) {
        for (const childRule of childRules) {
          results.push(...extractFieldRulesFromRule(childRule))
        }
      }
    }
  }

  return results
}

/**
 * @internal
 */
export function resolveTypeForArrayItem(
  item: unknown,
  candidates: SchemaType[],
): SchemaType | undefined {
  // if there is only one type available, assume that it's the correct one
  if (candidates.length === 1) return candidates[0]

  const itemType = isTypedObject(item) && item._type
  const primitive =
    item === undefined || item === null || (!itemType && typeString(item).toLowerCase())

  if (primitive && primitive !== 'object') {
    return candidates.find((candidate) => candidate.jsonType === primitive)
  }

  return (
    candidates.find((candidate) => candidate.type?.name === itemType) ||
    candidates.find((candidate) => candidate.name === itemType) ||
    candidates.find((candidate) => candidate.name === 'object' && primitive === 'object')
  )
}

interface ValidateDocumentBaseOptions {
  /**
   * The document to be validated
   */
  document: SanityDocument
  /** The compiled schema to validate against. */
  schema: ValidationSchema

  /**
   * Translation resources and locale used by built-in and custom validators.
   * Pass a resolved workspace's `i18n` to preserve its translations.
   * Defaults to the built-in English resources when omitted.
   */
  i18n?: ValidationLocaleSource

  /** Signal used to cancel validation and any work it starts. */
  signal?: AbortSignal

  /**
   * Function used to check if referenced documents exists (and is published).
   *
   * If you're validating many documents in bulk, you may want to query for all
   * document IDs first and provide your own implementation using those.
   *
   * If no function is provided a default one will be provided that will batch
   * call the `doc` endpoint to check for document existence.
   */
  getDocumentExists?: (options: {id: string; signal?: AbortSignal}) => Promise<boolean>

  /**
   * Check referenced document types against the reference field's `to` types.
   * Defaults to `true` (`false` in Studio's `validateDocument`).
   * Uses batched network reads, including for weak references.
   * Without a client, checks that need a target lookup make validation incomplete.
   * Set to `false` to perform only the existing reference shape and existence checks.
   */
  validateReferenceTypes?: boolean

  /**
   * The maximum amount of custom validation functions to be running
   * concurrently at once. This helps prevent custom validators from
   * overwhelming backend services (e.g. called via fetch) used in async,
   * user-defined validation functions. (i.e. `rule.custom(async() => {})`)
   *
   * Note that lowering this number may also help in cases where a custom
   * validator could potentially exhaust the fetch concurrency. This is 5 by
   * default.
   */
  maxCustomValidationConcurrency?: number

  /**
   * The amount of allowed inflight fetch requests at once for this validation.
   * You may need to up this value if you have complex custom validations that
   * require many `client.fetch` requests at once. It's possible for a custom
   * validator to stall if there are not enough concurrent fetch requests
   * available to fulfill the custom validation. Must be a positive integer.
   * This is 25 by default.
   */
  maxFetchConcurrency?: number

  /**
   * The current user, when available. Used when resolving schema `hidden`
   * conditionals so validation matches what the form shows, and exposed to
   * custom validators and schema-level `validation` functions as
   * `context.currentUser`. If omitted, hidden is resolved with no user (e.g. CLI
   * or headless validation).
   */
  currentUser?: Omit<CurrentUser, 'role'> | null
}

/**
 * Options for validating a document. Custom validation is disabled when no client is provided.
 *
 * @beta
 */
export type ValidateDocumentOptions = ValidateDocumentBaseOptions & ValidationClientOptions

/**
 * Options for validating a batch of documents with shared request concurrency.
 * Custom validation is disabled when no client is provided.
 *
 * @beta
 */
export type ValidateDocumentsOptions = Omit<ValidateDocumentBaseOptions, 'document'> &
  ValidationClientOptions & {
    /** Documents to validate. Results are returned in the same order. */
    documents: SanityDocument[]
    /**
     * Looks up the type of a reference target the caller already has in memory.
     * A type means the target exists. Return `undefined` to use the usual lookup.
     * Validation of release versions uses the release's lookup.
     */
    getLocalReferenceType?: LocalReferenceTypeLookup
  }

type ValidationClientOptions =
  | {
      /** A configured client used for reference checks and custom validators. */
      client: ValidationClient
      /** Whether to run custom validation callbacks. Defaults to `true`. */
      customValidation?: boolean
    }
  | {
      /** Omit the client to perform local validation without custom callbacks. */
      client?: undefined
      customValidation?: false
    }

/** A compiled schema accepted across compatible `@sanity/types` versions. @beta */
export interface ValidationSchema {
  get(name: string): unknown
}

/**
 * A configured Sanity client accepted across compatible client versions.
 *
 * This structural type describes the capabilities used internally by validation.
 * The configured client is exposed to custom validators as a `SanityClient`, so it must be compatible with the full client API.
 *
 * @beta
 */
export interface ValidationClient {
  fetch: SanityClient['fetch']
  getDataUrl: SanityClient['getDataUrl']
  request: SanityClient['request']
  observable: Pick<SanityClient['observable'], 'fetch'>
  withConfig(config: Parameters<SanityClient['withConfig']>[0]): ValidationClient
}

/** The result of validating a complete document. @beta */
export interface DocumentValidationResult {
  /**
   * Compatibility summary: any marker produces `failed`, including execution errors.
   * @deprecated Will be removed in v7. Use `complete` and inspect marker levels and codes instead.
   */
  status: 'passed' | 'failed' | 'notEvaluated'
  /**
   * Whether every applicable check could be evaluated. When false, validation is inconclusive.
   * Custom validators must throw when they cannot evaluate; returned messages are treated as findings.
   */
  complete: boolean
  /** Validation markers. */
  markers: DocumentValidationMarker[]
}

/**
 * The validation capabilities required from a resolved Studio source or workspace.
 *
 * @beta
 */
export interface ValidationSource {
  /** The compiled schema to validate against. */
  schema: Schema

  /** Factory used to get the client passed to custom validators. */
  getClient: (clientOptions: {apiVersion: string}) => SanityClient

  /** Internationalization utilities used for validation messages. */
  i18n: LocaleSource
}

/**
 * Options accepted by the compatibility overload for Studio workspace validation.
 *
 * @beta
 */
export interface ValidateDocumentWorkspaceOptions extends Omit<
  ValidateDocumentBaseOptions,
  'schema' | 'i18n'
> {
  /** The resolved Studio workspace or source used for validation. */
  workspace: ValidationSource

  /**
   * Factory used to get the client passed to custom validators.
   *
   * @deprecated For internal use only
   */
  getClient?: ValidationSource['getClient']

  /** Validation environment exposed to custom validators. */
  environment?: 'cli' | 'studio'

  /** Whether to run custom validation callbacks. Defaults to `true`. */
  customValidation?: boolean
}

/**
 * Validates a document against the schema in a resolved Studio workspace or source.
 *
 * @beta
 * @deprecated Prefer {@link validateDocument} with `{document, schema, client}` for new code.
 */
export function validateDocumentWithWorkspace({
  document,
  workspace,
  getClient = workspace.getClient,
  getDocumentExists,
  environment = 'studio',
  maxCustomValidationConcurrency,
  maxFetchConcurrency,
  currentUser,
  customValidation,
  signal,
  validateReferenceTypes = true,
}: ValidateDocumentWorkspaceOptions): Promise<DocumentValidationMarker[]> {
  return validateDocumentInternal({
    currentUser,
    customValidation,
    document,
    environment,
    getClient,
    getDocumentExists,
    i18n: workspace.i18n,
    maxCustomValidationConcurrency,
    maxFetchConcurrency,
    schema: workspace.schema,
    signal,
    validateReferenceTypes,
  })
}

/**
 * Validates a document against a compiled schema. Returns failures and whether
 * validation completed
 * without deciding whether the document may be edited or published.
 *
 * @beta
 */
export function validateDocument(
  options: ValidateDocumentOptions,
): Promise<DocumentValidationResult> {
  const {document, ...sharedOptions} = options
  return evaluateDocumentInternal({document, ...normalizeValidationOptions(sharedOptions)})
}

/**
 * Validates documents against a compiled schema, sharing reference-check batching
 * and the fetch concurrency limit across the batch. Results match the input order.
 * The signal cancels the entire batch and any work it starts.
 *
 * @beta
 */
export function validateDocuments(
  options: ValidateDocumentsOptions,
): Promise<DocumentValidationResult[]> {
  const {documents, getLocalReferenceType, ...sharedOptions} = options
  return evaluateDocumentsInternal({
    documents,
    getLocalReferenceType,
    ...normalizeValidationOptions(sharedOptions),
  })
}

function normalizeValidationOptions(
  options: Omit<ValidateDocumentOptions, 'document'>,
): Omit<ValidateDocumentInternalOptions, 'document'> {
  const {
    client,
    customValidation = Boolean(options.client),
    getDocumentExists,
    i18n,
    schema,
    ...internalOptions
  } = options
  return {
    ...internalOptions,
    customValidation,
    environment: 'cli',
    getClient: client
      ? // oxlint-disable-next-line typescript/no-unsafe-type-assertion -- runtime-compatible clients may come from another major
        ({apiVersion}) => client.withConfig({apiVersion}) as unknown as SanityClient
      : throwClientUnavailable,
    getDocumentExists: getDocumentExists || (client ? undefined : throwClientUnavailable),
    // oxlint-disable-next-line typescript/no-unsafe-type-assertion -- translation sources may use another compatible i18next version
    i18n: (i18n ?? getFallbackLocaleSource()) as LocaleSource,
    // oxlint-disable-next-line typescript/no-unsafe-type-assertion -- compiled schemas may come from another compatible package version
    schema: schema as Schema,
  }
}

/** @internal */
export interface ValidateDocumentInternalOptions {
  document: SanityDocument
  schema: Schema
  getClient: (clientOptions: {apiVersion: string}) => SanityClient
  getDocumentExists?: (options: {id: string; signal?: AbortSignal}) => Promise<boolean>
  validateReferenceTypes?: boolean
  i18n?: LocaleSource
  environment: 'cli' | 'studio'
  maxCustomValidationConcurrency?: number
  maxFetchConcurrency?: number
  currentUser?: Omit<CurrentUser, 'role'> | null
  customValidation?: boolean
  signal?: AbortSignal
  /** Called for each check that could not run, such as one that needs a client the run lacks. */
  onSkippedCheck?: (check: SkippedValidationCheck) => void
  onCustomCheck?: NonNullable<InternalValidationContext['__internal']>['onCustomCheck']
}

function createDocumentValidationResult(
  markers: ValidationMarker[],
  complete: boolean,
): DocumentValidationResult {
  // Compiled rules from another version may return execution failures without calling markIncomplete.
  const isComplete = complete && !markers.some(hasEvaluationFailure)
  return {
    status: getDocumentValidationStatus(markers, isComplete),
    complete: isComplete,
    markers: markers.map(toDocumentValidationMarker),
  }
}

/** Whether a rule could not be evaluated, as opposed to a rule that the document breaks. */
export function hasEvaluationFailure(value: unknown): boolean {
  if (!isRecord(value)) return false
  switch (value.code) {
    case validationMarkerCodes.validationException:
    case validationMarkerCodes.documentUnknownType:
      return true
    case validationMarkerCodes.ruleAllFailed:
    case validationMarkerCodes.ruleEitherFailed:
      return (
        isRecord(value.details) &&
        Array.isArray(value.details.causes) &&
        value.details.causes.some(hasEvaluationFailure)
      )
    default:
      return false
  }
}

function getDocumentValidationStatus(
  markers: ValidationMarker[],
  complete: boolean,
): DocumentValidationResult['status'] {
  if (markers.length > 0) return 'failed'
  if (!complete) return 'notEvaluated'
  return 'passed'
}

/** @internal */
export function validateDocumentInternal(
  options: ValidateDocumentInternalOptions,
): Promise<DocumentValidationMarker[]> {
  return evaluateDocumentInternal(options).then(({markers}) => markers)
}

/** @internal */
export function evaluateDocumentInternal(
  options: ValidateDocumentInternalOptions,
): Promise<DocumentValidationResult> {
  const {document, ...sharedOptions} = options
  return evaluateDocumentsInternal({documents: [document], ...sharedOptions}).then(
    ([result]) => result,
  )
}

function evaluateDocumentsInternal({
  documents,
  schema,
  getClient,
  getDocumentExists,
  getLocalReferenceType,
  i18n = getFallbackLocaleSource(),
  environment,
  maxCustomValidationConcurrency,
  maxFetchConcurrency,
  currentUser,
  customValidation = true,
  signal,
  validateReferenceTypes = true,
  onSkippedCheck,
  onCustomCheck,
}: Omit<ValidateDocumentInternalOptions, 'document'> & {
  documents: SanityDocument[]
  getLocalReferenceType?: LocalReferenceTypeLookup
}): Promise<DocumentValidationResult[]> {
  if (signal?.aborted) return Promise.reject(signal.reason)
  if (documents.length === 0) return Promise.resolve([])

  const limitConcurrency = createClientConcurrencyLimiter(
    maxFetchConcurrency ?? DEFAULT_MAX_FETCH_CONCURRENCY,
    signal,
  )
  const getConcurrencyLimitedClient = (clientOptions: {apiVersion: string}) =>
    limitConcurrency(getClient(clientOptions))
  const batchedGetDocumentExists = getDocumentExists
    ? undefined
    : createBatchedGetDocumentExists(getClient(DEFAULT_VALIDATION_CLIENT_OPTIONS), signal)
  const batchedGetDocumentType = validateReferenceTypes
    ? createBatchedGetDocumentType(
        () => getConcurrencyLimitedClient(DEFAULT_VALIDATION_CLIENT_OPTIONS),
        signal,
      )
    : undefined

  return Promise.all(
    documents.map((document) => {
      const resolveReference = batchedGetDocumentExists
        ? createReferenceResolver({
            document,
            getDocumentExists: batchedGetDocumentExists,
            isUnpublished: ({id, signal: checkSignal}) =>
              getConcurrencyLimitedClient(DEFAULT_VALIDATION_CLIENT_OPTIONS).fetch<boolean>(
                '*[_id == $id][0]._system.delete == true',
                {id},
                {perspective: 'raw', signal: checkSignal, tag: 'validation.release-reference'},
              ),
          })
        : async (options: {id: string; signal?: AbortSignal}) =>
            (await getDocumentExists!(options)) ? options.id : undefined
      const resolvedReferences = new Map<string, string>()
      return evaluateDocument({
        document,
        getClient: getConcurrencyLimitedClient,
        i18n,
        schema,
        getDocumentExists: async (options) => {
          const resolvedId = await resolveReference(options)
          if (batchedGetDocumentType && resolvedId) resolvedReferences.set(options.id, resolvedId)
          return resolvedId !== undefined
        },
        getDocumentType: batchedGetDocumentType
          ? async (id) => {
              const resolvedId = resolvedReferences.get(id)
              return resolvedId ? batchedGetDocumentType(resolvedId) : undefined
            }
          : undefined,
        getLocalReferenceType:
          getLocalReferenceType && isVersionId(document._id as DocumentId)
            ? undefined
            : getLocalReferenceType,
        environment,
        maxCustomValidationConcurrency,
        currentUser,
        customValidation,
        signal,
        onSkippedCheck,
        onCustomCheck,
        pace: createUnpacedPace(),
      })
    }),
  )
}

export {type ValidationScheduling} from './util/pace'

/**
 * @internal
 */
export interface ValidateDocumentObservableOptions extends Pick<
  ValidationContext,
  'getDocumentExists' | 'i18n' | 'signal' | 'currentUser'
> {
  /** Lookup for resolved target types. Omit to disable type checks. */
  getDocumentType?: (id: string) => Promise<string | undefined>
  getLocalReferenceType?: LocalReferenceTypeLookup
  getClient: (options: {apiVersion: string}) => SanityClient
  document: SanityDocument
  schema: Schema
  environment: 'cli' | 'studio'
  maxCustomValidationConcurrency?: number
  customValidation?: boolean
  /**
   * How the run is paced (see {@link ValidationScheduling}), `idle` when omitted. It can change
   * while the run is in flight: a switch to `immediate` speeds the run up without restarting it.
   */
  scheduling?: BehaviorSubject<ValidationScheduling>
  /** Called for each check that could not run, such as one that needs a client the run lacks. */
  onSkippedCheck?: (check: SkippedValidationCheck) => void
  onCustomCheck?: NonNullable<InternalValidationContext['__internal']>['onCustomCheck']
}

const customValidationConcurrencyLimiters = new WeakMap<Schema, ConcurrencyLimiter>()

/**
 * Validates a document against the given schema, returning an Observable
 * @internal
 */
export function validateDocumentObservable(
  options: ValidateDocumentObservableOptions,
): Observable<DocumentValidationMarker[]> {
  return evaluateDocumentObservable(options).pipe(map(({markers}) => markers))
}

/**
 * Validates a document against the given schema, including completion status.
 * @internal
 */
export function evaluateDocumentObservable(
  options: ValidateDocumentObservableOptions,
): Observable<DocumentValidationResult> {
  return new Observable((subscriber) => {
    const controller = new AbortController()
    const {signal} = options
    const abort = () => controller.abort(signal?.reason)

    if (signal?.aborted) abort()
    else signal?.addEventListener('abort', abort, {once: true})

    void evaluateDocument({
      ...options,
      signal: controller.signal,
      pace: createPace(options.scheduling),
    }).then(
      (result) => {
        subscriber.next(result)
        subscriber.complete()
      },
      (error) => subscriber.error(error),
    )

    return () => {
      signal?.removeEventListener('abort', abort)
      controller.abort()
    }
  })
}

async function evaluateDocument(
  options: ValidateDocumentObservableOptions & {pace: Pace},
): Promise<DocumentValidationResult> {
  const {pace, signal} = options
  try {
    signal?.throwIfAborted()
    return await raceWithSignal(evaluateDocumentWithoutCancellation(options), signal)
  } finally {
    pace.dispose()
  }
}

async function evaluateDocumentWithoutCancellation({
  document,
  getClient,
  i18n = getFallbackLocaleSource(),
  schema,
  getDocumentExists,
  getDocumentType,
  getLocalReferenceType,
  environment,
  maxCustomValidationConcurrency,
  currentUser,
  customValidation = true,
  signal,
  onSkippedCheck,
  onCustomCheck,
  pace,
}: ValidateDocumentObservableOptions & {pace: Pace}): Promise<DocumentValidationResult> {
  try {
    if (typeof document?._type !== 'string') {
      throw new Error(`Tried to validate a value without a '_type'`)
    }

    const documentType = schema.get(document._type)

    if (!documentType) {
      if (environment === 'studio') {
        console.warn(
          'Schema type for object type "%s" not found, skipping validation',
          document._type,
        )
        return createDocumentValidationResult([], false)
      }

      return createDocumentValidationResult(
        [
          {
            code: validationMarkerCodes.documentUnknownType,
            details: {documentType: document._type},
            level: 'warning',
            message: `Could not find schema type for type '${document._type}', skipping validation`,
            path: [],
          },
        ],
        false,
      )
    }

    let customValidationConcurrencyLimiter = customValidationConcurrencyLimiters.get(schema)
    if (!customValidationConcurrencyLimiter) {
      customValidationConcurrencyLimiter = new ConcurrencyLimiter(
        maxCustomValidationConcurrency ?? DEFAULT_MAX_CUSTOM_VALIDATION_CONCURRENCY,
      )
      customValidationConcurrencyLimiters.set(schema, customValidationConcurrencyLimiter)
    }

    // `Rule.validate()` returns markers only, so completeness is tracked separately.
    let complete = true
    const validationOptions: ValidateItemOptions = {
      getClient,
      schema,
      parent: undefined,
      value: document,
      path: [],
      document: document,
      type: documentType,
      i18n,
      getDocumentExists,
      environment,
      customValidationConcurrencyLimiter,
      currentUser,
      customValidation,
      signal,
      __internal: {
        getDocumentType,
        getLocalReferenceType,
        markIncomplete: () => {
          complete = false
        },
        onSkippedCheck,
        onCustomCheck,
        pace,
      },
    }

    await i18n.loadNamespaces(['validation'])
    const markers = await validateItemAsync(validationOptions)
    return createDocumentValidationResult(markers, complete)
  } catch (err) {
    if (signal?.aborted) throw signal.reason
    if (typeof document?._type !== 'string') throw err
    console.error(err)

    const message =
      err instanceof Error
        ? err.message
        : isRecord(err) && typeof err.message === 'string'
          ? err.message
          : 'Unknown error'
    const errorMarker: DocumentValidationMarker = {
      code: validationMarkerCodes.validationException,
      level: 'error',
      message,
      item: {message},
      path: [],
    }

    return createDocumentValidationResult([errorMarker], false)
  }
}

/**
 * this is used make optional properties required by replacing optionals with
 * `T[P] | undefined`. this is used to prevent errors in `validateItem` where
 * an option from a previous invocation would be incorrectly passed down.
 *
 * https://medium.com/terria/typescript-transforming-optional-properties-to-required-properties-that-may-be-undefined-7482cb4e1585
 */
type ExplicitUndefined<T> = {
  [P in keyof Required<T>]: Pick<T, P> extends Required<Pick<T, P>> ? T[P] : T[P] | undefined
}

export type ValidateItemOptions = {
  value: unknown
  customValidationConcurrencyLimiter?: ConcurrencyLimiter
  hidden?: boolean
  customValidation?: boolean
  signal?: AbortSignal
  /** See {@link ValidateDocumentObservableOptions.scheduling}. */
  scheduling?: BehaviorSubject<ValidationScheduling>
  __internal?: InternalValidationContext['__internal']
} & Pick<ValidationContext, 'currentUser'> &
  ExplicitUndefined<Omit<ValidationContext, 'hidden' | 'signal' | 'currentUser'>>

export async function validateItem(opts: ValidateItemOptions): Promise<ValidationMarker[]> {
  opts.signal?.throwIfAborted()
  const inheritedPace = opts.__internal?.pace
  const pace = inheritedPace ?? createPace(opts.scheduling)
  try {
    return await raceWithSignal(
      validateItemAsync(
        inheritedPace
          ? opts
          : {
              ...opts,
              __internal: {...opts.__internal, pace},
            },
      ),
      opts.signal,
    )
  } finally {
    if (!inheritedPace) pace.dispose()
  }
}

function validateRule(
  rule: Rule,
  value: unknown,
  context: InternalValidationContext,
): Promise<ValidationMarker[]> {
  return rule.validate(value, context)
}

type ValidationTask = () => Promise<ValidationMarker[]>

export async function runValidationTasks(
  tasks: ValidationTask[],
  concurrency: number,
): Promise<ValidationMarker[][]> {
  const results: ValidationMarker[][] = []
  let nextIndex = 0
  let failed = false
  let failure: unknown

  async function worker() {
    while (!failed && nextIndex < tasks.length) {
      const task = tasks[nextIndex]
      nextIndex += 1
      try {
        // Each worker intentionally starts its next task only after its current task finishes.
        // oxlint-disable-next-line no-await-in-loop
        results.push(await task())
      } catch (error) {
        if (!failed) {
          failed = true
          failure = error
        }
      }
    }
  }

  await Promise.all(Array.from({length: Math.min(concurrency, tasks.length)}, () => worker()))
  if (failed) throw failure
  return results
}

async function validateItemAsync({
  value,
  type,
  path = [],
  parent,
  customValidationConcurrencyLimiter,
  environment,
  customValidation = true,
  scheduling: _scheduling,
  __internal: inheritedInternal,
  ...restOfContext
}: ValidateItemOptions): Promise<ValidationMarker[]> {
  // The run's pacer is created once, by `evaluateDocumentObservable` or by the outermost
  // `validateItem` call, and shared with every nested value so that the whole run is paced as one.
  const pace = inheritedInternal?.pace
  if (!pace) throw new Error('Validation item was started without a pace')
  const __internal = inheritedInternal

  // Track whether any ancestor in the tree is hidden.
  // It will be true if this field OR any ancestor is hidden.
  // This allows validation rules to check `context.hidden` to skip validation for hidden fields,
  // without needing to know whether the field itself or an ancestor caused it to be hidden.
  const ancestorHidden = restOfContext.hidden === true
  const resolveHiddenForType = (
    schemaType: SchemaType | undefined,
    schemaValue: unknown,
    schemaParent: unknown,
    schemaPath: ValidationContext['path'],
    ancestorHiddenValue: boolean,
  ) => {
    // If there is no schema type, fall back to the ancestor's hidden state.
    if (!schemaType) {
      return ancestorHiddenValue
    }
    if (ancestorHiddenValue) return true
    try {
      return resolveConditionalProperty(schemaType.hidden, {
        ...restOfContext,
        parent: schemaParent,
        value: schemaValue,
        path: schemaPath || [],
        currentUser: restOfContext.currentUser ?? null,
      })
    } catch (error) {
      if (!(error instanceof CurrentUserUnavailableError)) throw error
      // Whether the field is hidden depends on the user, which a server does not have. Rules that
      // skip hidden fields must not block then, and the run records that it could not tell. Other
      // rules run as usual, because they also apply to hidden fields.
      __internal.onSkippedCheck?.({
        path: schemaPath || [],
        reason: 'current-user-unavailable',
      })
      return true
    }
  }
  const hidden = resolveHiddenForType(type, value, parent, path, ancestorHidden)

  // Note: this validator is added here because it's conditional based on the
  // environment. It is a separate rule because `.warning()` sets the level of
  // every check on a rule, which would downgrade the schema's own checks.
  const unknownFieldsRule =
    // if the value is an object
    typeof value === 'object' &&
    value !== null &&
    // and the schema type is an object type
    type?.jsonType === 'object' &&
    // and if somewhere in it's type chain, it inherits from object or document
    getTypeChain(type).find((t) => ['object', 'document', 'file', 'image'].includes(t.name)) &&
    // and the environment is not the studio
    environment !== 'studio'
      ? new RuleClass(type)
          .custom(markInternalValidator(unknownFieldsValidator(type)), {
            bypassConcurrencyLimit: true,
          })
          .warning()
      : undefined

  const rules = normalizeValidationRules(type, {
    ...restOfContext,
    hidden,
    environment,
    parent,
    path,
    type,
  })
  // run validation for the current value
  const selfRules = unknownFieldsRule ? [...rules, unknownFieldsRule] : rules
  const selfChecks: ValidationTask[] = selfRules.map(
    (rule) => () =>
      validateRule(rule, value, {
        ...restOfContext,
        environment,
        hidden,
        parent,
        path,
        type,
        __internal: {
          ...__internal,
          customValidation,
          customValidationConcurrencyLimiter,
        },
      }),
  )

  // run validation for nested values (conditionally)
  let nestedChecks: ValidationTask[] = []

  const shouldRunNestedObjectValidation =
    // run nested validation for objects
    type?.jsonType === 'object' &&
    // if the value is truthy
    (!!value || // or
      // (the value is null or undefined) and the top-level value is required
      ((value === null || value === undefined) && rules.some((rule) => rule.isRequired())))

  if (shouldRunNestedObjectValidation) {
    const fieldTypes = type.fields.reduce<Record<string, SchemaType>>((acc, field) => {
      acc[field.name] = field.type
      return acc
    }, {})

    // Validation for rules set at the object level with `Rule.fields({/* ... */})`
    // Use extractFieldRulesFromRule to handle Rule.fields() inside Rule.all() or Rule.either()
    nestedChecks = nestedChecks.concat(
      rules
        .flatMap((rule) => extractFieldRulesFromRule(rule))
        .flatMap((fieldResults) => Object.entries(fieldResults))
        .flatMap(([name, validation]) => {
          const fieldType = fieldTypes[name]
          const nestedValue = isRecord(value) ? value[name] : undefined
          const fieldContext = {
            ...restOfContext,
            parent: value,
            path: path.concat(name),
            type: fieldType,
            environment,
            hidden: resolveHiddenForType(fieldType, nestedValue, value, path.concat(name), hidden),
          }
          return normalizeValidationRules({...fieldType, validation}, fieldContext).map(
            (subRule) => () =>
              validateRule(subRule, nestedValue, {
                ...fieldContext,
                __internal: {
                  ...__internal,
                  customValidation,
                  customValidationConcurrencyLimiter,
                },
              }),
          )
        }),
    )

    // Validation from each field's schema `validation: Rule => {/* ... */}` function.
    // Construct child tasks only when the parent's scheduler starts them.
    nestedChecks = nestedChecks.concat(
      type.fields.map(
        (field) => () =>
          validateItemAsync({
            ...restOfContext,
            hidden,
            parent: value,
            value: isRecord(value) ? value[field.name] : undefined,
            path: path.concat(field.name),
            type: field.type,
            environment,
            customValidationConcurrencyLimiter,
            customValidation,
            __internal,
          }),
      ),
    )
  }

  // note: unlike objects, arrays should not run nested validation for undefined
  // values because we won't have a valid path to put a marker (i.e. missing the
  // key or index in the path) and the downstream form builder won't have a
  // valid target component
  const shouldRunNestedValidationForArrays = type?.jsonType === 'array' && Array.isArray(value)

  if (shouldRunNestedValidationForArrays) {
    nestedChecks = nestedChecks.concat(
      value.map(
        (item, index) => () =>
          validateItemAsync({
            ...restOfContext,
            hidden,
            parent: value,
            value: item,
            path: path.concat(isKeyedObject(item) ? {_key: item._key} : index),
            type: resolveTypeForArrayItem(item, type.of),
            environment,
            customValidationConcurrencyLimiter,
            customValidation,
            __internal,
          }),
      ),
    )
  }

  // A single leaf rule already emits the complete marker array.
  if (
    selfChecks.length === 1 &&
    nestedChecks.length === 0 &&
    !rules.some((rule) => extractFieldRulesFromRule(rule).length > 0)
  ) {
    const wait = pace.wait(restOfContext.signal)
    if (wait) await wait
    restOfContext.signal?.throwIfAborted()
    return selfChecks[0]()
  }

  // Every check waits for its turn as the run's pacer sees fit (see `ValidationScheduling`).
  const results = flatten(
    await runValidationTasks(
      [...selfChecks, ...nestedChecks].map((validateNode) => async () => {
        const wait = pace.wait(restOfContext.signal)
        if (wait) await wait
        restOfContext.signal?.throwIfAborted()
        return validateNode()
      }),
      40,
    ),
  )

  // Deduplicate markers when `_fieldRules` are present because they can cause repeat markers.
  if (rules.some((rule) => extractFieldRulesFromRule(rule).length > 0)) {
    return deduplicateMarkers(results)
  }
  return results
}

function deduplicateMarkers(markers: ValidationMarker[]): ValidationMarker[] {
  const buckets = new Map<string, ValidationMarker[]>()

  return markers.filter((marker) => {
    const key = JSON.stringify([marker.level, marker.code, marker.message, marker.path])
    const bucket = buckets.get(key)
    if (!bucket) {
      buckets.set(key, [marker])
      return true
    }

    if (bucket.some((existing) => isEqual(existing, marker))) return false

    bucket.push(marker)
    return true
  })
}

function hasValidationMarkerCode(marker: ValidationMarker): marker is DocumentValidationMarker {
  return typeof marker.code === 'string'
}

function toDocumentValidationMarker(marker: ValidationMarker): DocumentValidationMarker {
  if (hasValidationMarkerCode(marker)) return marker

  return {
    ...marker,
    code: validationMarkerCodes.validationFailed,
  }
}
