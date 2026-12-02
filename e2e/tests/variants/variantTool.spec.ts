import {expect, type Page, type TestInfo} from '@playwright/test'
import {type SanityClient} from '@sanity/client'

import {test} from '../../studio-test'

const VARIANT_DOCUMENTS_PATH = '_.variants'
const VARIANT_DOCUMENT_TYPE = 'system.variant'

// Variant definition actions are only routable on a newer API version than the
// shared e2e client default (2021-08-31). This matches the version the studio
// uses for these calls (VARIANTS_STUDIO_CLIENT_OPTIONS).
const VARIANTS_API_VERSION = 'v2025-08-18'

function getVariantsClient(sanityClient: SanityClient): SanityClient {
  return sanityClient.withConfig({apiVersion: VARIANTS_API_VERSION})
}

const E2E_VARIANT_TITLE_RUN_ID = `${Date.now().toString(36)}${Math.random()
  .toString(36)
  .slice(2, 10)}`

interface VariantDocument {
  _id: `${typeof VARIANT_DOCUMENTS_PATH}.${string}`
  _type: typeof VARIANT_DOCUMENT_TYPE
  name?: string
  conditions: Array<{_key: string; _type?: 'condition'; name: string; value: string}>
  priority: number
  metadata?: {
    title?: string
    [key: string]: unknown
  }
}

/** The array shape the Studio writes `conditions` in, for a `name → value` map. */
function expectedConditions(conditions: Record<string, string>) {
  return Object.entries(conditions).map(([name, value]) => ({
    _key: expect.any(String),
    _type: 'condition',
    name,
    value,
  }))
}

/**
 * The array shape `sanity.action.variant.definition.create` stores. An object is still
 * accepted, but the overview then treats the definition as unmigrated and replaces
 * "New variant definition" with the migrate action, which these tests need to stay visible.
 * `_key` matches the create-action example; matching ignores it.
 */
function toStoredConditions(
  conditions: Record<string, string> = {},
): VariantDocument['conditions'] {
  return Object.entries(conditions).map(([name, value]) => ({
    _key: name,
    _type: 'condition' as const,
    name,
    value,
  }))
}

function normalizeTitlePart(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
}

function createVariantTitlePrefix(testInfo: TestInfo = test.info()): string {
  const projectName = normalizeTitlePart(testInfo.project.name)
  const testName = normalizeTitlePart(testInfo.title)

  return `E2E Variants ${E2E_VARIANT_TITLE_RUN_ID} ${projectName} worker ${testInfo.parallelIndex} retry ${testInfo.retry} ${testName}`
}

async function createVariantDefinition(
  sanityClient: SanityClient,
  options: {
    variantId: string
    /** `name → value` map. Stored as the array shape by `toStoredConditions`. */
    conditions?: Record<string, string>
    priority?: number
    metadata?: VariantDocument['metadata']
  },
): Promise<void> {
  // Variant definition actions are available at runtime, but their payloads are
  // not yet typed on SanityClient.action(). The shape below matches the API
  // contract in packages/sanity/src/core/variants/ACTIONS.md; remove `as never`
  // once @sanity/client exports these action types.
  await getVariantsClient(sanityClient).action({
    actionType: 'sanity.action.variant.definition.create',
    variantId: options.variantId,
    conditions: toStoredConditions(options.conditions),
    priority: options.priority ?? 0,
    metadata: options.metadata,
  } as never)
}

function isVariantNotFoundError(error: unknown): boolean {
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

async function deleteVariantDocuments(
  sanityClient: SanityClient,
  titlePrefix: string,
): Promise<void> {
  const client = getVariantsClient(sanityClient)

  const documents = await client.fetch<Array<{_id: string}>>(
    `*[
      _type == $variantDocumentType &&
      _id in path("${VARIANT_DOCUMENTS_PATH}.*") &&
      metadata.title match $titleGlob
    ]{_id}`,
    {
      titleGlob: `${titlePrefix}*`,
      variantDocumentType: VARIANT_DOCUMENT_TYPE,
    },
  )

  // Delete each document independently so one failure does not skip the rest,
  // and ignore "not found" — a variant may have already been removed via the UI
  // in the test body, or the query may return a stale read of a deleted doc.
  const results = await Promise.allSettled(
    documents.map((document) =>
      // Same untyped-action workaround as createVariantDefinition above.
      client.action({
        actionType: 'sanity.action.variant.definition.delete',
        variantId: getVariantShortId(document._id),
      } as never),
    ),
  )

  const unexpectedError = results.find(
    (result): result is PromiseRejectedResult =>
      result.status === 'rejected' && !isVariantNotFoundError(result.reason),
  )

  if (unexpectedError) {
    throw unexpectedError.reason
  }
}

function createRunId(label: string): string {
  const {parallelIndex, project, retry} = test.info()
  const projectName = project.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')

  return `${label}-${projectName}-${parallelIndex}-${retry}-${E2E_VARIANT_TITLE_RUN_ID}`
}

function getVariantShortId(variantDocumentId: string): string {
  return variantDocumentId.startsWith(`${VARIANT_DOCUMENTS_PATH}.`)
    ? variantDocumentId.slice(`${VARIANT_DOCUMENTS_PATH}.`.length)
    : variantDocumentId
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

async function openVariantsTool(page: Page): Promise<void> {
  await page.goto('/variants')
  await expect(page.getByRole('heading', {name: 'Variant definitions'}).first()).toBeVisible()
  // The heading renders before the overview has settled its data subscriptions.
  // Wait for the create button to be interactive so the first dialog-open click
  // is not dispatched while the page is still mounting and silently dropped.
  await expect(page.getByRole('button', {name: 'New variant definition'}).first()).toBeEnabled()
}

async function openCreateVariantDialog(page: Page) {
  const createVariantButton = page.getByRole('button', {name: 'New variant definition'}).first()
  const dialog = page.getByRole('dialog', {name: 'Create variant definition'})

  // Under parallel CI load the studio occasionally drops the first click while it
  // is still reconciling the shared variants subscription, leaving the dialog
  // closed. Nothing reopens it, so a single click would wait out the full
  // visibility timeout. Retry the open action until the dialog actually appears.
  await expect(async () => {
    if (await dialog.isVisible()) {
      return
    }

    await createVariantButton.click()
    await expect(dialog).toBeVisible({timeout: 5_000})
  }).toPass({intervals: [1_000, 2_000, 3_000], timeout: 30_000})

  // The dialog chrome can be visible a beat before the form inside it is
  // interactive. Wait for the first condition key input so callers can fill
  // fields without racing the dialog's initial render.
  await expect(getConditionKeyInputs(dialog).first()).toBeVisible()

  return dialog
}

function getConditionKeyInputs(pageOrDialog: Page | ReturnType<Page['getByRole']>) {
  return pageOrDialog.getByTestId('variant-form-condition-key')
}

function getConditionValueInputs(pageOrDialog: Page | ReturnType<Page['getByRole']>) {
  return pageOrDialog.getByTestId('variant-form-condition-value')
}

async function fillConditionRow(
  dialog: ReturnType<Page['getByRole']>,
  index: number,
  key: string,
  value: string,
): Promise<void> {
  const keyInput = getConditionKeyInputs(dialog).nth(index)
  const valueInput = getConditionValueInputs(dialog).nth(index)

  // Wait for each input with the longer expect timeout before filling. The
  // condition inputs re-render as the shared variants subscription streams
  // suggestions, so the default action timeout can be too tight to find them
  // under parallel CI load.
  await expect(keyInput).toBeVisible()
  await keyInput.fill(key)
  await expect(valueInput).toBeVisible()
  await valueInput.fill(value)
}

async function findVariantDocumentByTitle(
  sanityClient: SanityClient,
  title: string,
): Promise<VariantDocument | null> {
  return sanityClient.fetch<VariantDocument | null>(
    `*[
      _type == "${VARIANT_DOCUMENT_TYPE}" &&
      _id in path("${VARIANT_DOCUMENTS_PATH}.*") &&
      metadata.title == $title
    ][0]{
      _id,
      _type,
      name,
      conditions,
      priority,
      metadata,
    }`,
    {title},
  )
}

async function waitForVariantDocument(
  sanityClient: SanityClient,
  title: string,
): Promise<VariantDocument> {
  let document: VariantDocument | null = null

  await expect
    .poll(
      async () => {
        document = await findVariantDocumentByTitle(sanityClient, title)

        return document?._id ?? null
      },
      {message: `variant document "${title}" should be persisted`},
    )
    .not.toBeNull()

  if (!document) {
    throw new Error(`Variant document "${title}" was not found`)
  }

  return document
}

async function submitCreateVariantDialog(
  page: Page,
  sanityClient: SanityClient,
  title: string,
): Promise<VariantDocument> {
  await expect(page.getByTestId('submit-variant-button')).toBeEnabled()
  await page.getByTestId('submit-variant-button').click()

  await expect(page).toHaveURL(/\/variants\/[^/?#]+$/)
  expect(new URL(page.url()).pathname).not.toContain(`${VARIANT_DOCUMENTS_PATH}.`)

  const document = await waitForVariantDocument(sanityClient, title)

  const shortVariantId = getVariantShortId(document._id)
  expect(new URL(page.url()).pathname).toMatch(
    new RegExp(`/variants/${escapeRegExp(shortVariantId)}$`),
  )

  return document
}

function getVariantRow(page: Page, title: string) {
  return page.getByTestId('table-row').filter({hasText: title})
}

test.describe('Variants create flow', () => {
  test.afterEach(async ({sanityClient}, testInfo) => {
    // Teardown failures should not mask passing assertions; log and continue.
    try {
      await deleteVariantDocuments(sanityClient, createVariantTitlePrefix(testInfo))
    } catch (error) {
      console.warn('Failed to clean up variant documents:', error)
    }
  })

  test('creates a variant and persists conditions', async ({page, sanityClient}) => {
    const runId = createRunId('happy')
    const title = `${createVariantTitlePrefix()} Loyal Customers ${runId}`
    const value = `loyal-${runId}`

    await openVariantsTool(page)
    const dialog = await openCreateVariantDialog(page)

    await dialog.getByTestId('variant-form-title').fill(title)
    await fillConditionRow(dialog, 0, 'audience', value)

    const document = await submitCreateVariantDialog(page, sanityClient, title)

    expect(document._id).toMatch(new RegExp(`^${escapeRegExp(VARIANT_DOCUMENTS_PATH)}\\.`))
    expect(document._type).toBe(VARIANT_DOCUMENT_TYPE)
    expect(document.metadata?.title).toBe(title)
    expect(document.conditions).toEqual(expectedConditions({audience: value}))
  })

  test('validates title and complete condition rows', async ({page}) => {
    await openVariantsTool(page)
    const dialog = await openCreateVariantDialog(page)
    const submitButton = dialog.getByTestId('submit-variant-button')
    const addConditionButton = dialog.getByRole('button', {name: 'Add condition'})
    const titleInput = dialog.getByTestId('variant-form-title')

    await expect(submitButton).toBeEnabled()
    await expect(addConditionButton).toBeDisabled()

    await submitButton.click()
    await expect(dialog).toBeVisible()
    await expect(dialog.getByTestId('variant-form-title-error')).toHaveText('Title is required')

    await titleInput.fill(`${createVariantTitlePrefix()} Validation ${createRunId('validation')}`)
    await expect(dialog.getByTestId('variant-form-title-error')).toBeHidden()

    // A condition row needs both a key and a value before another row can be added.
    await getConditionKeyInputs(dialog).first().fill('audience')
    await expect(addConditionButton).toBeDisabled()

    await getConditionValueInputs(dialog).first().fill('loyal')
    await expect(addConditionButton).toBeEnabled()

    await addConditionButton.click()
    await expect(getConditionKeyInputs(dialog)).toHaveCount(2)
    await expect(addConditionButton).toBeDisabled()
  })

  test('keeps duplicate condition keys invalid until the edited key is unique', async ({
    page,
    sanityClient,
  }) => {
    const runId = createRunId('duplicate')
    const title = `${createVariantTitlePrefix()} Duplicate Keys ${runId}`
    // Run-unique values so a leaked definition from an earlier attempt can never
    // trip the duplicate-condition-set validation on submit.
    const firstValue = `us-${runId}`
    const secondValue = `fr-${runId}`

    await openVariantsTool(page)
    const dialog = await openCreateVariantDialog(page)

    await dialog.getByTestId('variant-form-title').fill(title)
    await fillConditionRow(dialog, 0, 'audience', firstValue)
    await dialog.getByRole('button', {name: 'Add condition'}).click()

    const secondKeyInput = getConditionKeyInputs(dialog).nth(1)

    await secondKeyInput.fill('audience')
    await getConditionValueInputs(dialog).nth(1).fill(secondValue)
    await expect(dialog.getByTestId('variant-form-condition-key-error')).toHaveText(
      'Condition keys must be unique',
    )

    await dialog.getByTestId('submit-variant-button').click()
    await expect(dialog).toBeVisible()
    await expect(dialog.getByTestId('variant-form-condition-key-error')).toBeVisible()

    await secondKeyInput.fill('audience2')
    await expect(secondKeyInput).toHaveValue('audience2')
    await expect(dialog.getByTestId('variant-form-condition-key-error')).toBeHidden()

    const document = await submitCreateVariantDialog(page, sanityClient, title)

    expect(document.conditions).toEqual(
      expectedConditions({
        audience: firstValue,
        audience2: secondValue,
      }),
    )
  })

  test('preserves partial condition key editing from new to newton', async ({
    page,
    sanityClient,
  }) => {
    const runId = createRunId('partial')
    const title = `${createVariantTitlePrefix()} Partial Key ${runId}`
    // Run-unique values so a leaked definition from an earlier attempt can never
    // trip the duplicate-condition-set validation on submit.
    const firstValue = `us-${runId}`
    const secondValue = `gb-${runId}`

    await openVariantsTool(page)
    const dialog = await openCreateVariantDialog(page)

    await dialog.getByTestId('variant-form-title').fill(title)
    await fillConditionRow(dialog, 0, 'new', firstValue)
    await dialog.getByRole('button', {name: 'Add condition'}).click()

    const secondKeyInput = getConditionKeyInputs(dialog).nth(1)

    // oxlint-disable-next-line no-deprecated -- will fix in follow up PR
    await secondKeyInput.type('new')
    await expect(secondKeyInput).toHaveValue('new')
    await expect(dialog.getByTestId('variant-form-condition-key-error')).toHaveText(
      'Condition keys must be unique',
    )

    // oxlint-disable-next-line no-deprecated -- will fix in follow up PR
    await secondKeyInput.type('ton')
    await expect(secondKeyInput).toHaveValue('newton')
    await expect(dialog.getByTestId('variant-form-condition-key-error')).toBeHidden()

    await getConditionValueInputs(dialog).nth(1).fill(secondValue)
    await expect(dialog.getByTestId('submit-variant-button')).toBeEnabled()

    const document = await submitCreateVariantDialog(page, sanityClient, title)

    expect(document.conditions).toEqual(
      expectedConditions({
        new: firstValue,
        newton: secondValue,
      }),
    )
  })

  test('suggests condition keys and values from existing variants', async ({
    page,
    sanityClient,
  }) => {
    const runId = createRunId('autocomplete')
    const seededAudienceTitle = `${createVariantTitlePrefix()} Autocomplete Audience Seed ${runId}`
    const seededLanguageTitle = `${createVariantTitlePrefix()} Autocomplete Language Seed ${runId}`
    const title = `${createVariantTitlePrefix()} Autocomplete Created ${runId}`
    const audienceValue = `returning-${runId}`
    const languageValue = `en-${runId}`
    const sessionValue = `session-${runId}`

    await createVariantDefinition(sanityClient, {
      variantId: `${runId}-audience`,
      conditions: {audience: audienceValue},
      metadata: {title: seededAudienceTitle},
    })
    await createVariantDefinition(sanityClient, {
      variantId: `${runId}-language`,
      conditions: {language: languageValue},
      metadata: {title: seededLanguageTitle},
    })

    await openVariantsTool(page)
    await expect(getVariantRow(page, seededAudienceTitle)).toBeVisible()
    await expect(getVariantRow(page, seededLanguageTitle)).toBeVisible()

    const dialog = await openCreateVariantDialog(page)

    await dialog.getByTestId('variant-form-title').fill(title)

    await getConditionKeyInputs(dialog).first().fill('aud')
    await page.getByRole('option', {name: 'audience', exact: true}).click()
    await expect(getConditionKeyInputs(dialog).first()).toHaveValue('audience')

    await getConditionValueInputs(dialog).first().fill('ret')
    await expect(page.getByRole('option', {name: audienceValue, exact: true})).toBeVisible()
    await expect(page.getByRole('option', {name: languageValue, exact: true})).toBeHidden()
    await page.getByRole('option', {name: audienceValue, exact: true}).click()

    // The picked suggestion replicates the audience seed's entire condition set, and duplicate
    // condition sets can no longer be submitted. Add a run-unique second condition so the
    // created definition is a superset of the seed rather than a duplicate.
    await dialog.getByRole('button', {name: 'Add condition'}).click()
    await fillConditionRow(dialog, 1, 'session', sessionValue)

    const document = await submitCreateVariantDialog(page, sanityClient, title)

    expect(document.conditions).toEqual(
      expectedConditions({audience: audienceValue, session: sessionValue}),
    )
  })

  test('blocks duplicate titles and condition sets and links to the existing definition', async ({
    page,
    sanityClient,
  }) => {
    const runId = createRunId('uniqueness')
    const seedVariantId = `${runId}-seed`
    const seedTitle = `${createVariantTitlePrefix()} Uniqueness Seed ${runId}`
    const seedValue = `loyal-${runId}`

    await createVariantDefinition(sanityClient, {
      variantId: seedVariantId,
      conditions: {audience: seedValue},
      metadata: {title: seedTitle},
    })

    await openVariantsTool(page)
    await expect(getVariantRow(page, seedTitle)).toBeVisible()

    const dialog = await openCreateVariantDialog(page)

    // Duplicate title (title matching is case-insensitive) and the seed's exact condition set.
    await dialog.getByTestId('variant-form-title').fill(seedTitle.toUpperCase())
    await fillConditionRow(dialog, 0, 'audience', seedValue)

    await dialog.getByTestId('submit-variant-button').click()

    // Submission is blocked: the dialog stays open, no navigation happens, and both
    // errors name the seeded definition.
    await expect(dialog).toBeVisible()
    expect(new URL(page.url()).pathname).toMatch(/\/variants$/)

    const titleError = dialog.getByTestId('variant-form-title-error')
    const conditionsError = dialog.getByTestId('variant-form-conditions-duplicate-error')

    await expect(titleError).toContainText('A variant definition with this title already exists:')
    await expect(titleError.getByRole('link', {name: seedTitle})).toBeVisible()
    await expect(conditionsError).toContainText(
      'A variant definition with the same conditions already exists:',
    )
    await expect(conditionsError.getByRole('link', {name: seedTitle})).toBeVisible()

    // Making the condition set unique clears the conditions error; the title error remains.
    await getConditionValueInputs(dialog).first().fill(`${seedValue}-unique`)
    await expect(conditionsError).toBeHidden()
    await expect(titleError).toBeVisible()

    // The error links to the existing definition's detail page.
    await titleError.getByRole('link', {name: seedTitle}).click()
    await expect(page).toHaveURL(new RegExp(`/variants/${escapeRegExp(seedVariantId)}$`))
    await expect(page.getByRole('heading', {name: seedTitle})).toBeVisible()
    await expect(dialog).toBeHidden()
  })

  test('deletes a seeded variant from the overview', async ({page, sanityClient}) => {
    const runId = createRunId('delete')
    const variantId = `${runId}` as const
    const documentId = `${VARIANT_DOCUMENTS_PATH}.${variantId}` as const
    const title = `${createVariantTitlePrefix()} Delete Variant ${runId}`
    const value = `delete-${runId}`

    await createVariantDefinition(sanityClient, {
      variantId,
      conditions: {audience: value},
      metadata: {title},
    })

    await openVariantsTool(page)

    const row = getVariantRow(page, title)
    await expect(row).toBeVisible()

    // Target the stable actions-menu id rather than the last button in the row,
    // which would break if the row gains more buttons. `variantId` is the short id.
    await page.locator(`#variant-actions-${variantId}`).click()
    await page.getByRole('menuitem', {name: 'Delete variant definition'}).click()
    await page.getByTestId('confirm-button').click()

    await expect(row).toBeHidden()
    await expect.poll(async () => sanityClient.getDocument(documentId)).toBeUndefined()
  })

  test('deletes a seeded variant from the detail page', async ({page, sanityClient}) => {
    const runId = createRunId('delete-detail')
    const variantId = `${runId}` as const
    const documentId = `${VARIANT_DOCUMENTS_PATH}.${variantId}` as const
    const shortVariantId = getVariantShortId(documentId)
    const title = `${createVariantTitlePrefix()} Delete Detail Variant ${runId}`
    const value = `delete-detail-${runId}`

    await createVariantDefinition(sanityClient, {
      variantId,
      conditions: {audience: value},
      metadata: {title},
    })

    await page.goto(`/variants/${shortVariantId}`)
    await expect(page.getByRole('heading', {name: title})).toBeVisible()

    await page.getByTestId('variant-detail-menu-button').click()
    await page.getByRole('menuitem', {name: 'Delete variant definition'}).click()
    await page.getByTestId('confirm-button').click()

    await expect(page.getByRole('heading', {name: 'Variant definitions'}).first()).toBeVisible()
    await expect(getVariantRow(page, title)).toBeHidden()
    await expect.poll(async () => sanityClient.getDocument(documentId)).toBeUndefined()
  })
})
