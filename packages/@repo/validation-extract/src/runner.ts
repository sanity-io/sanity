import {type SanityClient} from '@sanity/client'
import {type SanityDocument, type Schema} from '@sanity/types'
import {
  type DocumentValidationResult,
  validateDocument,
  validateDocuments,
  type ValidationClient,
} from '@sanity/validation'
import {
  evaluateDocumentInternal,
  getFallbackLocaleSource,
  type LocaleSource,
} from '@sanity/validation/_internal'

import {
  hydrateValidationSchema,
  type HydrateValidationSchemaOptions,
  type HydrationDiagnostics,
} from './hydrate'

export type ValidationExecutionMode = 'server' | 'studio'

export interface HeadlessValidateDocumentOptions {
  /** Sanity document to validate */
  document: SanityDocument
  /** Sanity client used by async `context.getClient()` validators and reference checks */
  client?: ValidationClient
  /** Custom client factory (useful inside Web Workers bridging GROQ fetches over RPC) */
  getClient?: (options: {apiVersion: string}) => ValidationClient
  /** Custom existence lookup for reference validation */
  getDocumentExists?: (options: {id: string; signal?: AbortSignal}) => Promise<boolean>
  /**
   * Execution parity mode:
   * - `'server'` (default): runs `validateDocument` (`environment: 'cli'`), emitting unknown-field warnings and checking reference types when a client is supplied.
   * - `'studio'`: runs with `environment: 'studio'` and `validateReferenceTypes: false` by default, matching Studio's validation pipeline.
   */
  mode?: ValidationExecutionMode
  /** Override reference target type validation */
  validateReferenceTypes?: boolean
  /** Whether to execute `Rule.custom()` validators (defaults to `true` even without `client` so sync & HTTP `fetch` checks run) */
  customValidation?: boolean
  maxCustomValidationConcurrency?: number
  maxFetchConcurrency?: number
  i18n?: LocaleSource
  signal?: AbortSignal
}

export interface HeadlessValidationRunner {
  readonly schema: Schema
  readonly diagnostics: HydrationDiagnostics
  validate(options: HeadlessValidateDocumentOptions): Promise<DocumentValidationResult>
  validateMany(
    options: Omit<HeadlessValidateDocumentOptions, 'document'> & {
      documents: readonly SanityDocument[]
    },
  ): Promise<DocumentValidationResult[]>
}

function adaptClientOption(
  client?: ValidationClient,
  getClient?: (options: {apiVersion: string}) => ValidationClient,
): ValidationClient | undefined {
  if (client) return client
  if (!getClient) return undefined
  const base = getClient({apiVersion: '2025-02-19'})
  const stub: ValidationClient = {
    withConfig: (config) => {
      const apiVersion =
        config && 'apiVersion' in config && typeof config.apiVersion === 'string'
          ? config.apiVersion
          : '2025-02-19'
      return getClient({apiVersion})
    },
    fetch: base.fetch.bind(base),
    request: base.request.bind(base),
    getDataUrl: base.getDataUrl.bind(base),
    observable: {
      fetch: base.observable.fetch.bind(base.observable),
    },
  }
  return stub
}

function unavailableClient(): never {
  throw new Error('Sanity client is unavailable in this headless validation run.')
}

/**
 * Creates a reusable headless validator from serialized manifest types + strict-boundary
 * validation modules (`*.validation.*`). Works identically in Node, Sanity Blueprint Functions,
 * and Browser Web Workers.
 */
export function createValidationRunner(
  options: HydrateValidationSchemaOptions,
): HeadlessValidationRunner {
  const {schema, diagnostics} = hydrateValidationSchema(options)

  async function validate(
    runOptions: HeadlessValidateDocumentOptions,
  ): Promise<DocumentValidationResult> {
    const mode = runOptions.mode ?? 'server'
    const adaptedClient = adaptClientOption(runOptions.client, runOptions.getClient)
    const hasClient = Boolean(adaptedClient)
    const runCustom = runOptions.customValidation ?? true

    if (mode === 'server') {
      if (adaptedClient) {
        return validateDocument({
          document: runOptions.document,
          schema,
          client: adaptedClient,
          getDocumentExists: runOptions.getDocumentExists,
          validateReferenceTypes: runOptions.validateReferenceTypes ?? true,
          customValidation: runCustom,
          maxCustomValidationConcurrency: runOptions.maxCustomValidationConcurrency,
          maxFetchConcurrency: runOptions.maxFetchConcurrency,
          i18n: runOptions.i18n,
          signal: runOptions.signal,
        })
      }

      if (!runCustom) {
        return validateDocument({
          document: runOptions.document,
          schema,
          getDocumentExists: runOptions.getDocumentExists,
          validateReferenceTypes: runOptions.validateReferenceTypes ?? false,
          customValidation: false,
          maxCustomValidationConcurrency: runOptions.maxCustomValidationConcurrency,
          maxFetchConcurrency: runOptions.maxFetchConcurrency,
          i18n: runOptions.i18n,
          signal: runOptions.signal,
        })
      }
    }

    const resolveClient = adaptedClient
      ? ({apiVersion}: {apiVersion: string}) =>
          adaptedClient.withConfig({apiVersion}) as unknown as SanityClient
      : unavailableClient

    // `currentUser` is intentionally excluded in strict server/headless mode:
    // validation runs above user roles without a connection to the writer.
    return evaluateDocumentInternal({
      document: runOptions.document,
      schema,
      environment: mode === 'studio' ? 'studio' : 'cli',
      getClient: resolveClient,
      getDocumentExists:
        runOptions.getDocumentExists || (hasClient ? undefined : unavailableClient),
      validateReferenceTypes:
        runOptions.validateReferenceTypes ?? (mode === 'studio' ? false : hasClient),
      customValidation: runCustom,
      maxCustomValidationConcurrency: runOptions.maxCustomValidationConcurrency,
      maxFetchConcurrency: runOptions.maxFetchConcurrency,
      i18n: runOptions.i18n ?? getFallbackLocaleSource(),
      currentUser: undefined,
      signal: runOptions.signal,
    })
  }

  async function validateMany(
    runOptions: Omit<HeadlessValidateDocumentOptions, 'document'> & {
      documents: readonly SanityDocument[]
    },
  ): Promise<DocumentValidationResult[]> {
    const {documents, ...shared} = runOptions
    const mode = shared.mode ?? 'server'
    const adaptedClient = adaptClientOption(shared.client, shared.getClient)
    const runCustom = shared.customValidation ?? true

    if (mode === 'server' && adaptedClient) {
      return validateDocuments({
        documents: [...documents],
        schema,
        client: adaptedClient,
        getDocumentExists: shared.getDocumentExists,
        validateReferenceTypes: shared.validateReferenceTypes ?? true,
        customValidation: runCustom,
        maxCustomValidationConcurrency: shared.maxCustomValidationConcurrency,
        maxFetchConcurrency: shared.maxFetchConcurrency,
        i18n: shared.i18n,
        signal: shared.signal,
      })
    }

    return Promise.all(documents.map((document) => validate({...shared, document})))
  }

  return {
    schema,
    diagnostics,
    validate,
    validateMany,
  }
}
