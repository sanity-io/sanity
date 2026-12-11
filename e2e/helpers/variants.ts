import {type TestInfo} from '@playwright/test'
import {type SanityClient, type SanityDocumentStub} from '@sanity/client'

export const VARIANT_DOCUMENTS_PATH = '_.variants'
export const VARIANT_DOCUMENT_TYPE = 'system.variant'

// Variant actions are only routable on a newer API version than the shared e2e client default
// (2021-08-31). This matches the version the studio uses for these calls
// (VARIANTS_STUDIO_CLIENT_OPTIONS).
const VARIANTS_API_VERSION = 'v2025-08-18'

export function getVariantsClient(sanityClient: SanityClient): SanityClient {
  return sanityClient.withConfig({apiVersion: VARIANTS_API_VERSION})
}

const E2E_VARIANTS_RUN_ID = `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 10)}`

function normalizeTitlePart(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
}

/**
 * A title prefix unique to the test attempt, for variant definitions the test creates through the
 * UI, whose ids it does not know: cleanup finds them by this prefix.
 */
export function createVariantTitlePrefix(testInfo: TestInfo): string {
  const projectName = normalizeTitlePart(testInfo.project.name)
  const testName = normalizeTitlePart(testInfo.title)

  return `E2E Variants ${E2E_VARIANTS_RUN_ID} ${projectName} worker ${testInfo.parallelIndex} retry ${testInfo.retry} ${testName}`
}

/** An id unique to the test attempt, usable as a variant id (a single path segment). */
export function createRunId(label: string, testInfo: TestInfo): string {
  const projectName = testInfo.project.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')

  return `${label}-${projectName}-${testInfo.parallelIndex}-${testInfo.retry}-${E2E_VARIANTS_RUN_ID}`
}

export function getVariantShortId(variantDocumentId: string): string {
  return variantDocumentId.startsWith(`${VARIANT_DOCUMENTS_PATH}.`)
    ? variantDocumentId.slice(`${VARIANT_DOCUMENTS_PATH}.`.length)
    : variantDocumentId
}

/** The value of the `variant` sticky param that selects a variant of the default type. */
export function encodeVariantParam(variantId: string): string {
  return `variant:${getVariantShortId(variantId)}`
}

export function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

/**
 * The array shape `sanity.action.variant.definition.create` stores. An object is still accepted,
 * but the overview then treats the definition as unmigrated and replaces "New variant definition"
 * with the migrate action. `_key` matches the create-action example; matching ignores it.
 */
function toStoredConditions(conditions: Record<string, string> = {}) {
  return Object.entries(conditions).map(([name, value]) => ({
    _key: name,
    _type: 'condition' as const,
    name,
    value,
  }))
}

export async function createVariantDefinition(
  sanityClient: SanityClient,
  options: {
    variantId: string
    /** `name → value` map, stored in the array shape. */
    conditions?: Record<string, string>
    priority?: number
    metadata?: {title?: string; [key: string]: unknown}
  },
): Promise<void> {
  await getVariantsClient(sanityClient).action({
    actionType: 'sanity.action.variant.definition.create',
    variantId: options.variantId,
    conditions: toStoredConditions(options.conditions),
    priority: options.priority ?? 0,
    metadata: options.metadata,
  })
}

function isNotFoundError(error: unknown): boolean {
  if (typeof error !== 'object' || !error) return false

  const err = error as {
    statusCode?: unknown
    response?: {statusCode?: unknown}
    message?: unknown
  }

  const statusCode =
    typeof err.statusCode === 'number'
      ? err.statusCode
      : typeof err.response?.statusCode === 'number'
        ? err.response.statusCode
        : undefined

  return (
    statusCode === 404 || (typeof err.message === 'string' && err.message.includes('was not found'))
  )
}

/**
 * Deletes variant definitions by short id. Each is deleted independently, so one failure does not
 * skip the rest, and "not found" is ignored: a definition may already have been removed in the
 * test body, or a query may have returned a stale read of a deleted one. A definition that
 * documents still belong to cannot be deleted: delete them first with `deleteVariantVersions`.
 */
export async function deleteVariantDefinitions(
  sanityClient: SanityClient,
  variantIds: string[],
): Promise<void> {
  const client = getVariantsClient(sanityClient)

  const results = await Promise.allSettled(
    variantIds.map((variantId) =>
      client.action({
        actionType: 'sanity.action.variant.definition.delete',
        variantId: getVariantShortId(variantId),
      }),
    ),
  )

  const unexpectedError = results.find(
    (result): result is PromiseRejectedResult =>
      result.status === 'rejected' && !isNotFoundError(result.reason),
  )

  if (unexpectedError) {
    throw unexpectedError.reason
  }
}

/**
 * Creates the version of a document for a variant, in Drafts or, without `bundleId`, as the
 * published variant. Variant versions have opaque, server-generated ids, so they are created with
 * the variant create action and found again by the variant they belong to.
 */
export async function createVariantVersion(
  sanityClient: SanityClient,
  options: {
    publishedId: string
    variantId: string
    bundleId?: 'drafts'
    document: SanityDocumentStub
  },
): Promise<void> {
  await getVariantsClient(sanityClient).action({
    actionType: 'sanity.action.document.variant.create',
    publishedId: options.publishedId,
    variantId: getVariantShortId(options.variantId),
    ...(options.bundleId ? {bundleId: options.bundleId} : {}),
    document: options.document,
  })
}

/** The documents that belong to a variant, in every bundle. */
export async function getVariantVersions<T extends Record<string, unknown> = {_id: string}>(
  sanityClient: SanityClient,
  variantId: string,
  projection = '{_id}',
): Promise<T[]> {
  return getVariantsClient(sanityClient).fetch<T[]>(
    `*[sanity::partOfVariant($variantId)]${projection}`,
    {variantId: getVariantShortId(variantId)},
    {perspective: 'raw'},
  )
}

/** Deletes every document that belongs to the given variants, so the definitions can be deleted. */
export async function deleteVariantVersions(
  sanityClient: SanityClient,
  variantIds: string[],
): Promise<void> {
  const versions = await Promise.all(
    variantIds.map((variantId) => getVariantVersions(sanityClient, variantId)),
  )
  const ids = versions.flat().map(({_id}) => _id)
  if (ids.length === 0) return

  await ids.reduce((transaction, id) => transaction.delete(id), sanityClient.transaction()).commit()
}
