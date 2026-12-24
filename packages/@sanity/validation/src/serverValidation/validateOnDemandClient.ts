import {type OnDemandValidationRequest, type OnDemandValidationResponse} from './onDemandTypes'

const FUNCTION_NAME = 'validate-on-demand'
const API_VERSION = '2026-06-15'
/** Sent requests outlive the Function, which has 5 minutes, so that its own error is the one shown. */
const INVOKE_TIMEOUT_MS = 330_000

/**
 * The part of a configured Sanity client that is used, so that any major version of
 * `@sanity/client` works.
 *
 * @beta
 */
export interface ValidateOnDemandClient {
  config(): {projectId?: string; apiHost?: string; stackId?: string}
  withConfig(config: {apiVersion: string; useCdn: boolean}): ValidateOnDemandClient
  request<R>(options: {
    method?: string
    url: string
    query?: Record<string, string>
    headers?: Record<string, string>
    body?: unknown
    timeout?: number
    signal?: AbortSignal
  }): Promise<R>
}

/** @beta */
export interface ResolveValidationStackIdOptions {
  /** The ID of the Blueprint Stack with the `validate-on-demand` Function, such as `ST-abc123`. */
  stackId?: string
  signal?: AbortSignal
}

/** @beta */
export interface ValidateOnDemandOptions extends ResolveValidationStackIdOptions {
  /** How long to wait for the result, in milliseconds. */
  timeout?: number
}

interface StackSummary {
  id: string
  name: string
  resourceCount?: number
}

interface Stack extends StackSummary {
  resources?: {type?: string; name?: string}[]
}

/** Stacks that were looked up. Reading them takes one request per Stack in the project. */
const stackIds = new Map<string, Promise<string>>()

function getStatusCode(error: unknown): unknown {
  return typeof error === 'object' && error !== null && 'statusCode' in error
    ? error.statusCode
    : undefined
}

function getConfiguredStackId(
  client: ValidateOnDemandClient,
  options: ResolveValidationStackIdOptions,
): string | undefined {
  const env = typeof process === 'undefined' ? undefined : process.env
  return options.stackId || client.config().stackId || env?.SANITY_VALIDATION_STACK_ID || undefined
}

function getScopeHeaders(client: ValidateOnDemandClient): Record<string, string> {
  const {projectId} = client.config()
  if (!projectId) throw new Error('Validating on demand needs a client with a `projectId`')
  return {'X-Sanity-Scope-Type': 'project', 'X-Sanity-Scope-Id': projectId}
}

async function lookUpStackId(client: ValidateOnDemandClient): Promise<string> {
  const headers = getScopeHeaders(client)
  const blueprints = client.withConfig({apiVersion: API_VERSION, useCdn: false})
  try {
    const summaries = await blueprints.request<StackSummary[]>({url: '/blueprints/stacks', headers})
    const stacks = await Promise.all(
      summaries
        .filter(({resourceCount}) => resourceCount !== 0)
        .map(({id}) => blueprints.request<Stack>({url: `/blueprints/stacks/${id}`, headers})),
    )
    const matches = stacks.filter(({resources = []}) =>
      resources.some(
        ({type, name}) => type?.startsWith('sanity.function.') && name === FUNCTION_NAME,
      ),
    )
    if (matches.length === 1) return matches[0].id
    throw new Error(
      matches.length === 0
        ? `No Blueprint Stack in project ${client.config().projectId} has a \`${FUNCTION_NAME}\` Function. Deploy one, or set SANITY_VALIDATION_STACK_ID if the Stack belongs to the organization.`
        : `More than one Blueprint Stack has a \`${FUNCTION_NAME}\` Function: ${matches.map(({id, name}) => `${id} (${name})`).join(', ')}. Pass \`stackId\` or set SANITY_VALIDATION_STACK_ID.`,
    )
  } catch (error) {
    const statusCode = getStatusCode(error)
    if (statusCode !== 401 && statusCode !== 403) throw error
    throw new Error(
      `The client's token may not read Blueprint Stacks, so the one with \`${FUNCTION_NAME}\` cannot be looked up. Pass \`stackId\` or set SANITY_VALIDATION_STACK_ID. A Function in the same Blueprint can use \`invoke\` from \`@sanity/functions\` instead.`,
      {cause: error},
    )
  }
}

function getCacheKey(client: ValidateOnDemandClient): string {
  const {apiHost, projectId} = client.config()
  return `${apiHost}:${projectId}`
}

/**
 * Finds the Blueprint Stack to invoke, in this order: `options.stackId`, the client's `stackId`, the
 * `SANITY_VALIDATION_STACK_ID` environment variable, and the only Stack in the client's project with
 * a `validate-on-demand` Function. The last one needs a token that may read Blueprints, and is
 * remembered.
 *
 * @beta
 */
export async function resolveValidationStackId(
  client: ValidateOnDemandClient,
  options: ResolveValidationStackIdOptions = {},
): Promise<string> {
  const configured = getConfiguredStackId(client, options)
  if (configured) return configured

  options.signal?.throwIfAborted()
  const cacheKey = getCacheKey(client)
  let stackId = stackIds.get(cacheKey)
  if (!stackId) {
    // Callers share the lookup, so none of their signals cancels it
    stackId = lookUpStackId(client)
    stackIds.set(cacheKey, stackId)
    stackId.catch(() => stackIds.delete(cacheKey))
  }
  return stackId
}

/**
 * Validates documents with the rules deployed in the `validate-on-demand` Function, and waits for the
 * result. Give documents as `{id}` to validate what is stored, or as `{value}` to validate content
 * that is not. Nothing is written.
 *
 * ```ts
 * const {results} = await validate(client, {documents: [{id: 'drafts.article-1'}, {value: article}]})
 * ```
 *
 * @beta
 */
export async function validate(
  client: ValidateOnDemandClient,
  request: OnDemandValidationRequest,
  options: ValidateOnDemandOptions = {},
): Promise<OnDemandValidationResponse> {
  const {signal, timeout = INVOKE_TIMEOUT_MS} = options
  const blueprintStackId = await resolveValidationStackId(client, options)
  try {
    // The same request as `client.functions.invoke()`, which older clients do not have
    return await client
      .withConfig({apiVersion: API_VERSION, useCdn: false})
      .request<OnDemandValidationResponse>({
        method: 'POST',
        url: `/functions/${FUNCTION_NAME}/invoke`,
        query: {blueprintStackId, sync: 'true'},
        headers: getScopeHeaders(client),
        body: {event: {data: request}},
        timeout,
        signal,
      })
  } catch (error) {
    // The Stack may have been replaced since it was looked up
    if (getStatusCode(error) === 404) stackIds.delete(getCacheKey(client))
    throw error
  }
}
