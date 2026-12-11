import {expect, type Page} from '@playwright/test'
import {type SanityClient} from '@sanity/client'

import {
  createRunId,
  createVariantDefinition,
  createVariantTitlePrefix,
  deleteVariantDefinitions,
  escapeRegExp,
  getVariantShortId,
  getVariantsClient,
  VARIANT_DOCUMENT_TYPE,
  VARIANT_DOCUMENTS_PATH,
} from '../../helpers/variants'
import {test} from '../../studio-test'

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

/** Deletes the variant definitions the test created, found by their title prefix. */
async function deleteVariantDefinitionsByTitle(
  sanityClient: SanityClient,
  titlePrefix: string,
): Promise<void> {
  const documents = await getVariantsClient(sanityClient).fetch<Array<{_id: string}>>(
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

  await deleteVariantDefinitions(
    sanityClient,
    documents.map((document) => getVariantShortId(document._id)),
  )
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
      await deleteVariantDefinitionsByTitle(sanityClient, createVariantTitlePrefix(testInfo))
    } catch (error) {
      console.warn('Failed to clean up variant documents:', error)
    }
  })

  test('creates a variant and persists conditions', async ({page, sanityClient}) => {
    const runId = createRunId('happy', test.info())
    const title = `${createVariantTitlePrefix(test.info())} Loyal Customers ${runId}`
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

    await titleInput.fill(
      `${createVariantTitlePrefix(test.info())} Validation ${createRunId('validation', test.info())}`,
    )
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
    const runId = createRunId('duplicate', test.info())
    const title = `${createVariantTitlePrefix(test.info())} Duplicate Keys ${runId}`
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
    const runId = createRunId('partial', test.info())
    const title = `${createVariantTitlePrefix(test.info())} Partial Key ${runId}`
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
    const runId = createRunId('autocomplete', test.info())
    const seededAudienceTitle = `${createVariantTitlePrefix(test.info())} Autocomplete Audience Seed ${runId}`
    const seededLanguageTitle = `${createVariantTitlePrefix(test.info())} Autocomplete Language Seed ${runId}`
    const title = `${createVariantTitlePrefix(test.info())} Autocomplete Created ${runId}`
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
    const runId = createRunId('uniqueness', test.info())
    const seedVariantId = `${runId}-seed`
    const seedTitle = `${createVariantTitlePrefix(test.info())} Uniqueness Seed ${runId}`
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
    const runId = createRunId('delete', test.info())
    const variantId = `${runId}` as const
    const documentId = `${VARIANT_DOCUMENTS_PATH}.${variantId}` as const
    const title = `${createVariantTitlePrefix(test.info())} Delete Variant ${runId}`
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
    const runId = createRunId('delete-detail', test.info())
    const variantId = `${runId}` as const
    const documentId = `${VARIANT_DOCUMENTS_PATH}.${variantId}` as const
    const shortVariantId = getVariantShortId(documentId)
    const title = `${createVariantTitlePrefix(test.info())} Delete Detail Variant ${runId}`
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
