import {expect, type Locator, type Page} from '@playwright/test'
import {type SanityClient} from '@sanity/client'

import {
  getDocumentGroupInventory,
  openDocumentGroupInventory,
} from '../../helpers/documentGroupInventory'
import {expectSavedStatus} from '../../helpers/documentStatusAssertions'
import {
  createRunId,
  createVariantDefinition,
  createVariantVersion,
  deleteVariantDefinitions,
  deleteVariantVersions,
  encodeVariantParam,
  escapeRegExp,
  getVariantVersions,
} from '../../helpers/variants'
import {test as studioTest} from '../../studio-test'

/**
 * The editor's happy path through Content Variants: read a definition in the Variants tool, open
 * one of its documents, create the version of a variant the document lacks, edit it, compare it
 * with Default, publish it, and delete it again. At every step the test checks which variant and
 * which version is on screen, and that Default never changes behind the editor's back.
 */

interface SeededVariant {
  /** The short id, as in `_.variants.<variantId>`. */
  variantId: string
  title: string
}

interface VariantsSeed {
  /** A variant definition, deleted with every document in it when the test ends. */
  definition: (options: {
    label: string
    conditions?: Record<string, string>
    priority?: number
  }) => Promise<SeededVariant>
  /** A book with a Default draft and nothing published. Returns its published id. */
  book: (title: string) => Promise<string>
  /** The version of the book for the variant: its draft, or the published variant. */
  variantVersion: (options: {
    documentId: string
    variant: SeededVariant
    bundle: 'drafts' | 'published'
    title: string
  }) => Promise<void>
}

function createToken(): string {
  return Math.random().toString(36).slice(2, 8)
}

const test = studioTest.extend<{variantsSeed: VariantsSeed}>({
  variantsSeed: async ({sanityClient, _testContext}, _use, testInfo) => {
    const variantIds: string[] = []

    await _use({
      definition: async ({label, conditions, priority}) => {
        const variantId = createRunId(`${label.toLowerCase()}-${createToken()}`, testInfo)
        // Short enough for the header's variant pill, which cuts labels after 32 characters
        const title = `${label} ${createToken()}`
        await createVariantDefinition(sanityClient, {
          variantId,
          conditions: conditions ?? {audience: `e2e-${variantId}`},
          priority,
          metadata: {title},
        })
        variantIds.push(variantId)
        return {variantId, title}
      },
      book: async (title) => {
        // `_testContext` deletes the draft once the browser context has closed
        const documentId = _testContext.getUniqueDocumentId()
        await sanityClient.create({_id: `drafts.${documentId}`, _type: 'book', title})
        return documentId
      },
      variantVersion: async ({documentId, variant, bundle, title}) => {
        await createVariantVersion(sanityClient, {
          publishedId: documentId,
          variantId: variant.variantId,
          bundleId: bundle === 'drafts' ? 'drafts' : undefined,
          document: {_type: 'book', title},
        })
      },
    })

    // Teardown failures should not mask passing assertions; log and continue.
    try {
      await deleteVariantVersions(sanityClient, variantIds)
      await deleteVariantDefinitions(sanityClient, variantIds)
    } catch (error) {
      console.warn('Failed to clean up variants:', error)
    }
  },
  // The context depends on the seed, so the seed is torn down only after the context has closed
  // every page: no open document reacts to its versions being deleted.
  context: async ({variantsSeed: _variantsSeed, context}, _use) => {
    await _use(context)
  },
})

function bookPath(documentId: string, variant?: SeededVariant): string {
  return variant
    ? `/content/book;${documentId}?variant=${encodeURIComponent(encodeVariantParam(variant.variantId))}`
    : `/content/book;${documentId}`
}

function getDocumentPane(page: Page): Locator {
  return page.getByTestId('document-pane')
}

function getTitleInput(scope: Page | Locator): Locator {
  return scope.getByTestId('field-title').getByTestId('string-input')
}

/** Opens the book, waiting for the form of the version on screen. */
async function openBook(page: Page, documentId: string, variant?: SeededVariant): Promise<void> {
  await page.goto(bookPath(documentId, variant))
  await expect(getDocumentPane(page).getByTestId('form-view')).toBeVisible()
}

async function expectEditable(page: Page): Promise<void> {
  await expect(getDocumentPane(page).getByTestId('form-view')).not.toHaveAttribute('data-read-only')
}

/** The header's variant pill, and its Published and Draft badges. */
function getDocumentHeader(page: Page) {
  const navigation = getDocumentPane(page).getByTestId('document-panel-navigation')
  return {
    variantPill: navigation.getByTestId('document-variants-menu-button'),
    publishedBadge: navigation.getByTestId('document-panel-navigation-badge-published'),
    draftBadge: navigation.getByTestId('document-panel-navigation-badge-draft'),
  }
}

/** Picks a variant from the document header's variant menu. */
async function pickVariantFromHeader(page: Page, variant: SeededVariant): Promise<void> {
  await getDocumentHeader(page).variantPill.click()
  const menu = page.getByTestId('document-variants-menu')
  await expect(menu).toBeVisible()
  // The shared dataset holds every other test's definitions too: filter down to this one
  await menu.getByRole('textbox').fill(variant.title)
  await menu.getByTestId(`document-variant-_.variants.${variant.variantId}`).click()
  await expect(getDocumentHeader(page).variantPill).toHaveText(variant.title)
}

/** A version row in the inventory: `set` is the bundle (Published, Draft), `name` the variant. */
function getInventoryVersion(page: Page, set: 'Published' | 'Draft', name: string): Locator {
  return getDocumentGroupInventory(page).locator(
    `[data-variant-set="${set}"] [data-variant-name="${name}"]`,
  )
}

/** Anything that takes typed text and is neither read-only nor disabled. */
const EDITABLE_TEXT_SELECTOR = [
  'input:not([type="hidden"], [type="file"], [type="checkbox"], [type="radio"], [readonly], [disabled])',
  'textarea:not([readonly], [disabled])',
  '[contenteditable="true"]',
].join(', ')

/** Clicks into a string field and types, expecting its text to stay as it was. */
async function expectTypingIgnored(page: Page, field: Locator): Promise<void> {
  await field.getByTestId('string-input-portable-text').click()
  await page.keyboard.type(' typed')
  await expect(field).not.toContainText('typed')
}

async function checkInventoryVersion(row: Locator, name: string): Promise<void> {
  // A row's checkbox shows once the row is hovered
  await row.hover()
  await row.getByRole('checkbox', {name: `Select ${name}`}).check()
}

/**
 * Checks the variant's Draft and Published rows in the inventory and presses Delete. Returns the
 * confirmation dialog.
 */
async function requestVariantVersionsDeletion(
  page: Page,
  variant: SeededVariant,
): Promise<Locator> {
  await openDocumentGroupInventory(page)
  const inventory = getDocumentGroupInventory(page)
  await checkInventoryVersion(getInventoryVersion(page, 'Draft', variant.title), variant.title)
  await checkInventoryVersion(getInventoryVersion(page, 'Published', variant.title), variant.title)
  await expect(inventory.getByTestId('selected-count-status')).toHaveText('2 selected')
  await inventory.getByRole('button', {name: 'Delete', exact: true}).click()

  const dialog = page.getByRole('dialog', {name: 'Delete 2 versions'})
  await expect(dialog).toBeVisible()
  return dialog
}

async function getVersionTitles(
  sanityClient: SanityClient,
  variant: SeededVariant,
): Promise<Array<{title: string; bundleId: string | null}>> {
  return getVariantVersions<{title: string; bundleId: string | null}>(
    sanityClient,
    variant.variantId,
    '{title, "bundleId": _system.bundleId}',
  )
}

async function getDefaultTitles(sanityClient: SanityClient, documentId: string) {
  const [draft, published] = await Promise.all([
    sanityClient.getDocument(`drafts.${documentId}`),
    sanityClient.getDocument(documentId),
  ])
  return {draft: draft?.title, published: published?.title}
}

/** A definition with one document in it: the book's Default draft, and a draft for the variant. */
async function seedBookInVariant(
  variantsSeed: VariantsSeed,
  definition: Parameters<VariantsSeed['definition']>[0] = {label: 'Returning'},
) {
  const token = createToken()
  const defaultTitle = `Default title ${token}`
  const variantTitle = `Variant title ${token}`
  const variant = await variantsSeed.definition(definition)
  const documentId = await variantsSeed.book(defaultTitle)
  await variantsSeed.variantVersion({documentId, variant, bundle: 'drafts', title: variantTitle})
  return {variant, documentId, defaultTitle, variantTitle}
}

test.describe('Variants editing', () => {
  test('reads a definition as targeting sentences, a priority line and its documents', async ({
    page,
    variantsSeed,
  }) => {
    const {variant, variantTitle} = await seedBookInVariant(variantsSeed, {
      label: 'Returning',
      conditions: {audience: 'new', locale: 'de-DE'},
      priority: 5,
    })

    await page.goto(`/variants/${variant.variantId}`)
    await expect(page.getByTestId('variant-title-display')).toHaveText(variant.title)

    // Who sees this variant: one sentence per condition, joined by "and"
    const targeting = page.getByTestId('variant-detail-targeting')
    await expect(targeting.getByRole('listitem')).toHaveText([
      'Audience is new',
      'and',
      'Locale is de-DE',
    ])
    await expect(targeting.getByTestId('variant-detail-priority')).toHaveText(
      'Priority 5. When variants match equally, the higher priority wins.',
    )

    // The documents with a version for this variant, previewed with the variant's content
    const rows = page.getByTestId('variant-documents-table').getByTestId('table-row')
    await expect(rows).toHaveCount(1)
    await expect(rows.first()).toContainText(variantTitle)
    await expect(rows.first()).toContainText('Draft')
  })

  test('opens a document from the definition with that variant selected', async ({
    page,
    variantsSeed,
  }) => {
    const {variant, documentId, variantTitle} = await seedBookInVariant(variantsSeed)

    await page.goto(`/variants/${variant.variantId}`)
    const row = page.getByTestId('variant-documents-table').getByTestId('table-row')
    await expect(row).toContainText(variantTitle)
    await row.getByRole('link').click()

    await expect(page).toHaveURL(new RegExp(`;${escapeRegExp(documentId)}(\\?|$)`))
    expect(new URL(page.url()).searchParams.get('variant')).toBe(
      encodeVariantParam(variant.variantId),
    )

    // The header names the variant, and Draft as the version on screen
    const header = getDocumentHeader(page)
    await expect(header.variantPill).toHaveText(variant.title)
    await expect(header.draftBadge).toHaveAttribute('data-selected')
    await expect(header.draftBadge).toHaveAttribute('data-active')
    await expect(header.publishedBadge).not.toHaveAttribute('data-selected')
    await expect(header.publishedBadge).not.toHaveAttribute('data-active')

    await expect(getTitleInput(getDocumentPane(page))).toHaveValue(variantTitle)
    await expectEditable(page)
  })

  test('shows the missing-draft banner and disables publish for a variant the document lacks', async ({
    page,
    variantsSeed,
  }) => {
    const {variant, documentId} = await seedBookInVariant(variantsSeed)
    const missing = await variantsSeed.definition({label: 'Missing'})

    await openBook(page, documentId, variant)
    await expectEditable(page)

    await pickVariantFromHeader(page, missing)

    const banner = page.getByTestId('document-not-in-variant-banner')
    await expect(banner).toHaveText(
      `This document has no draft for the variant ${missing.title} yet. Create one to start editing.`,
    )
    await expect(banner).toHaveAttribute('data-case', 'create')

    // Nothing to edit or publish until the variant's draft exists
    const header = getDocumentHeader(page)
    await expect(header.draftBadge).toHaveAttribute('data-selected')
    await expect(header.draftBadge).not.toHaveAttribute('data-active')
    await expect(getDocumentPane(page).getByTestId('form-view')).toHaveAttribute('data-read-only')
    await expect(page.getByTestId('document-status-bar-greyed')).toBeVisible()
    await expect(page.getByTestId('action-publish')).toBeDisabled()
  })

  test('creates the missing variant from the banner through the inventory form', async ({
    page,
    sanityClient,
    variantsSeed,
  }) => {
    const {documentId, defaultTitle} = await seedBookInVariant(variantsSeed)
    const missing = await variantsSeed.definition({label: 'Missing'})

    await openBook(page, documentId, missing)
    const banner = page.getByTestId('document-not-in-variant-banner')
    await expect(banner).toBeVisible()

    // With the inventory open, the banner hands creating over to the inventory's form
    await openDocumentGroupInventory(page)
    await expect(banner).toHaveText(
      `This document has no draft for the variant ${missing.title} yet. Create it in the document inventory.`,
    )
    await banner.getByTestId('document-not-in-variant-banner-inventory-link').click()

    const form = getDocumentGroupInventory(page).getByTestId('create-variant-form')
    await expect(form).toBeVisible()
    await expect(banner.getByTestId('document-not-in-variant-banner-hand-off')).toHaveText(
      'Finish creating it in the document inventory.',
    )
    // The variant the editor picked in the header, in Drafts, copied from Default's draft
    await expect(form.getByTestId('create-variant-variant-menu-value')).toHaveText(missing.title)
    await expect(form.getByTestId('create-variant-target-menu-value')).toHaveText('Drafts')
    await expect(form.getByTestId('create-variant-base-menu-value')).toHaveText('Default · Draft')

    await form.getByTestId('create-variant-confirm').click()

    await expect(form).toBeHidden()
    await expect(banner).toBeHidden()
    await expectEditable(page)
    await expect(getTitleInput(getDocumentPane(page))).toHaveValue(defaultTitle)
    await expect(getInventoryVersion(page, 'Draft', missing.title)).toHaveAttribute('data-current')

    await expect
      .poll(() => getVersionTitles(sanityClient, missing))
      .toEqual([{title: defaultTitle, bundleId: 'drafts'}])
    expect(await getDefaultTitles(sanityClient, documentId)).toEqual({
      draft: defaultTitle,
      published: undefined,
    })
  })

  test('saves edits to the variant draft and leaves Default unchanged', async ({
    page,
    sanityClient,
    variantsSeed,
  }) => {
    const {variant, documentId, defaultTitle, variantTitle} = await seedBookInVariant(variantsSeed)
    const editedTitle = `${variantTitle} edited`

    await openBook(page, documentId, variant)
    const titleInput = getTitleInput(getDocumentPane(page))
    await expect(titleInput).toHaveValue(variantTitle)
    await expectEditable(page)

    await titleInput.fill(editedTitle)
    await expectSavedStatus(page.getByTestId('pane-footer'))

    await expect
      .poll(() => getVersionTitles(sanityClient, variant))
      .toEqual([{title: editedTitle, bundleId: 'drafts'}])
    expect(await getDefaultTitles(sanityClient, documentId)).toEqual({
      draft: defaultTitle,
      published: undefined,
    })

    // Back on Default, the form shows Default's own draft
    await getDocumentHeader(page).variantPill.click()
    await page.getByTestId('document-variants-menu').getByTestId('document-variant-default').click()
    await expect(getDocumentHeader(page).variantPill).toHaveText('Variants')
    await expect(titleInput).toHaveValue(defaultTitle)
  })

  test('compares Default with the variant side by side, read-only', async ({
    page,
    sanityClient,
    variantsSeed,
  }) => {
    const {variant, documentId, defaultTitle, variantTitle} = await seedBookInVariant(variantsSeed)

    await openBook(page, documentId, variant)
    await openDocumentGroupInventory(page)
    await getDocumentGroupInventory(page)
      .getByTestId('document-group-inventory-compare-versions')
      .click()

    // Each side is labelled with its role and names the version it shows
    await expect(page.getByTestId('diff-view-side-label-previous')).toHaveText('Reference')
    await expect(page.getByTestId('diff-view-side-label-next')).toHaveText('Comparing with')
    await expect(page.getByTestId('diff-view-document-picker-previous')).toHaveText(
      `${variant.title} · Draft`,
    )
    await expect(page.getByTestId('diff-view-document-picker-next')).toHaveText('Default · Draft')

    // The Reference side comes first in the view, then the side compared with it
    const comparison = page
      .getByRole('dialog')
      .filter({has: page.getByTestId('diff-view-side-label-previous')})
    const titles = comparison.getByTestId('field-title')
    await expect(titles).toHaveCount(2)
    await expect(titles.nth(0)).toContainText(variantTitle)
    await expect(titles.nth(1)).toContainText(defaultTitle)

    // Neither side takes input
    await expect(comparison.locator(EDITABLE_TEXT_SELECTOR)).toHaveCount(0)
    await expectTypingIgnored(page, titles.nth(0))
    await expectTypingIgnored(page, titles.nth(1))
    await expect
      .poll(() => getVersionTitles(sanityClient, variant))
      .toEqual([{title: variantTitle, bundleId: 'drafts'}])
    expect(await getDefaultTitles(sanityClient, documentId)).toEqual({
      draft: defaultTitle,
      published: undefined,
    })
  })

  test('publishes the variant without touching Default', async ({
    page,
    sanityClient,
    variantsSeed,
  }) => {
    const {variant, documentId, defaultTitle, variantTitle} = await seedBookInVariant(variantsSeed)

    await openBook(page, documentId, variant)
    await expectEditable(page)
    await openDocumentGroupInventory(page)
    await expect(getInventoryVersion(page, 'Draft', variant.title)).toHaveAttribute('data-current')

    await page.getByTestId('action-publish').click()
    await expect(page.getByText('Version was published')).toBeVisible()

    // The variant is published, and its draft is gone: the form shows the published variant, and
    // the inventory holds a placeholder for the draft the first edit will create
    await expect(getInventoryVersion(page, 'Published', variant.title)).toBeVisible()
    const pendingDraft = getDocumentGroupInventory(page).getByTestId('pending-draft-row')
    await expect(pendingDraft).toHaveAttribute('data-variant-name', variant.title)
    // Drawn with a dashed outline: the open row, still pending
    await expect(pendingDraft).toHaveAttribute('data-current')
    await expect(pendingDraft).toHaveAttribute('data-pending')
    await expect(pendingDraft).toContainText('Not created yet')
    await expect(getInventoryVersion(page, 'Draft', 'Default')).toBeVisible()
    await expect(getTitleInput(getDocumentPane(page))).toHaveValue(variantTitle)

    const header = getDocumentHeader(page)
    await expect(header.publishedBadge).toHaveAttribute('data-active')
    await expect(header.draftBadge).not.toHaveAttribute('data-active')

    await expect
      .poll(() => getVersionTitles(sanityClient, variant))
      .toEqual([{title: variantTitle, bundleId: null}])
    expect(await getDefaultTitles(sanityClient, documentId)).toEqual({
      draft: defaultTitle,
      published: undefined,
    })
  })

  test('deletes the selected variant versions from the inventory', async ({
    page,
    sanityClient,
    variantsSeed,
  }) => {
    const {variant, documentId, defaultTitle, variantTitle} = await seedBookInVariant(variantsSeed)
    await variantsSeed.variantVersion({
      documentId,
      variant,
      bundle: 'published',
      title: variantTitle,
    })

    await openBook(page, documentId)
    const dialog = await requestVariantVersionsDeletion(page, variant)
    await dialog.getByTestId('confirm-button').click()

    await expect(dialog).toBeHidden()
    await expect(getInventoryVersion(page, 'Draft', variant.title)).toBeHidden()
    await expect(getInventoryVersion(page, 'Published', variant.title)).toBeHidden()
    await expect(getInventoryVersion(page, 'Draft', 'Default')).toBeVisible()

    await expect.poll(() => getVersionTitles(sanityClient, variant)).toEqual([])
    expect(await getDefaultTitles(sanityClient, documentId)).toEqual({
      draft: defaultTitle,
      published: undefined,
    })
  })

  test('names the variant versions it deletes in the confirmation', async ({
    page,
    variantsSeed,
  }) => {
    test.fail(
      true,
      "The confirmation previews a variant version with Default's content, and labels it with its opaque scope id instead of its variant and bundle",
    )
    const {variant, documentId, variantTitle} = await seedBookInVariant(variantsSeed)
    await variantsSeed.variantVersion({
      documentId,
      variant,
      bundle: 'published',
      title: variantTitle,
    })

    await openBook(page, documentId)
    const dialog = await requestVariantVersionsDeletion(page, variant)

    // The variant's own content, and which variant and bundle each version is
    await expect(dialog).toContainText(variantTitle)
    await expect(dialog).toContainText(variant.title)
  })
})
