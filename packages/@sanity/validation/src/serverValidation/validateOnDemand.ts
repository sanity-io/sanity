import {type SanityClient} from '@sanity/client'
import {type SanityDocument, type ValidationMarker} from '@sanity/types'

import {validationMarkerCodes} from '../codes'
import {hasEvaluationFailure} from '../validateDocument'
import {type CheckedMarkers, type ServerValidator} from './createServerValidator'
import {
  type OnDemandDocument,
  type OnDemandValidationCheck,
  type OnDemandValidationCheckInfo,
  type OnDemandValidationRequest,
  type OnDemandValidationResponse,
  type OnDemandValidationResult,
  type OnDemandValidationStatus,
} from './onDemandTypes'

/** Documents validated at the same time, so that a large batch does not flood the Content Lake. */
const DOCUMENT_CONCURRENCY = 10

const SCHEMA_RULES_CHECK = 'sanity.schemaRules'

interface ValidateOnDemandOptions {
  validator: ServerValidator
  /** Reads the documents given by ID, and runs the checks that need a client. */
  client: SanityClient
  schemaVersion: string
  signal?: AbortSignal
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function isOnDemandDocument(value: unknown): value is OnDemandDocument {
  if (!isRecord(value) || 'id' in value === 'value' in value) return false
  return 'id' in value ? typeof value.id === 'string' : isRecord(value.value)
}

function parseRequest(request: unknown): OnDemandValidationRequest {
  if (!isRecord(request) || !Array.isArray(request.documents)) {
    throw new Error('Expected a request of {documents: [{id} or {value}]}')
  }
  const {documents, schemaVersion, deferred} = request
  const invalidIndex = documents.findIndex((document) => !isOnDemandDocument(document))
  if (invalidIndex !== -1) {
    throw new Error(`Expected documents[${invalidIndex}] to be either {id} or {value}`)
  }
  if (schemaVersion !== undefined && typeof schemaVersion !== 'string') {
    throw new Error('Expected schemaVersion to be a string')
  }
  if (deferred !== undefined && deferred !== 'skip' && deferred !== 'run') {
    throw new Error("Expected deferred to be 'skip' or 'run'")
  }
  return {documents, schemaVersion, deferred}
}

/**
 * Whether the document breaks the rule for certain, also when a part of the rule could not run: one
 * broken rule settles `all`, but `either` needs every one of its rules to be broken.
 */
function isBrokenRule(failure: unknown): boolean {
  if (!hasEvaluationFailure(failure)) return true
  if (!isRecord(failure) || !isRecord(failure.details)) return false
  const {causes} = failure.details
  if (!Array.isArray(causes)) return false
  return failure.code === validationMarkerCodes.ruleAllFailed
    ? causes.some(isBrokenRule)
    : causes.every(isBrokenRule)
}

function getOutcome(markers: ValidationMarker[]): OnDemandValidationStatus {
  if (markers.some((marker) => marker.level === 'error' && isBrokenRule(marker))) return 'invalid'
  return markers.every(isBrokenRule) ? 'valid' : 'failed'
}

function getDocumentStatus(checks: OnDemandValidationCheck[]): OnDemandValidationStatus {
  if (checks.some(({status}) => status === 'invalid')) return 'invalid'
  return checks.some(({status}) => status === 'failed') ? 'failed' : 'valid'
}

async function mapConcurrently<T, R>(items: T[], map: (item: T) => Promise<R>): Promise<R[]> {
  const results: R[] = []
  const entries = items.entries()
  await Promise.all(
    Array.from({length: DOCUMENT_CONCURRENCY}, async () => {
      for (const [index, item] of entries) {
        // oxlint-disable-next-line no-await-in-loop -- a worker takes its next document when it is done with one
        results[index] = await map(item)
      }
    }),
  )
  return results
}

/**
 * Validates stored documents and values with every rule in the schema. Nothing is written, not even
 * for a stored document.
 *
 * @internal
 */
export async function validateOnDemand(
  untrustedRequest: unknown,
  {validator, client, schemaVersion, signal}: ValidateOnDemandOptions,
): Promise<OnDemandValidationResponse> {
  const request = parseRequest(untrustedRequest)
  if (request.schemaVersion !== undefined && request.schemaVersion !== schemaVersion) {
    throw new Error(
      `The deployed rules have schema version ${schemaVersion}, not ${request.schemaVersion}`,
    )
  }
  const deferred = request.deferred ?? 'run'

  const ids = request.documents.flatMap((document) => ('id' in document ? document.id : []))
  const stored =
    ids.length > 0
      ? await client.fetch<SanityDocument[]>(
          '*[_id in $ids]',
          {ids: [...new Set(ids)]},
          {perspective: 'raw', signal, tag: 'validation.on-demand'},
        )
      : []
  const storedById = new Map(stored.map((document) => [document._id, document]))

  async function validateDocument(input: OnDemandDocument): Promise<OnDemandValidationResult> {
    const documentId = 'id' in input ? input.id : null
    const document =
      'id' in input
        ? storedById.get(input.id)
        : // Rules may read the ID, for example to leave the document itself out of a query
          ({_id: `drafts.${crypto.randomUUID()}`, ...input.value} as SanityDocument)
    const revision = documentId === null ? undefined : document?._rev

    const toCheck = (
      name: string,
      mode: OnDemandValidationCheckInfo['mode'],
      markers: ValidationMarker[] | undefined,
    ): OnDemandValidationCheck => {
      const check = {kind: 'validation' as const, name, mode, version: schemaVersion}
      if (!markers) return {status: 'notChecked', check}
      const outcome = getOutcome(markers)
      return {
        status: outcome,
        check,
        stamp: {
          documentId,
          ...(revision && {revision}),
          check,
          schemaVersion,
          outcome,
          failure:
            outcome === 'failed'
              ? {message: markers.find((marker) => !isBrokenRule(marker))!.message}
              : null,
          findings: markers.map(({path, level, code, details, message}) => ({
            path,
            level,
            code: code || validationMarkerCodes.validationFailed,
            ...(details && {details}),
            message,
          })),
          createdAt: new Date().toISOString(),
        },
      }
    }
    const fail = (message: string): CheckedMarkers => ({
      declared: [
        {code: validationMarkerCodes.validationException, level: 'error', message, path: []},
      ],
      custom: [],
    })

    const {declared, custom} =
      typeof document?._type === 'string'
        ? await validator.check(document, {client, signal, customValidation: deferred === 'run'})
        : fail(document ? 'The value has no `_type`' : 'The document does not exist')

    const checks = [
      toCheck(SCHEMA_RULES_CHECK, 'inline', declared),
      ...custom.map(({name, markers}) => toCheck(name, 'deferred', markers)),
    ]
    return {
      documentId,
      ...(revision && {revision}),
      status: getDocumentStatus(checks),
      checks,
    }
  }

  return {schemaVersion, results: await mapConcurrently(request.documents, validateDocument)}
}
