import {errors, expect, type Page} from '@playwright/test'
import {type SanityClient} from '@sanity/client'

import {createUniqueDocument} from '../../helpers/createUniqueDocument'
import {clearPreference} from '../../helpers/preferences'
import {uniqueSearchWord} from '../../helpers/uniqueSearchWord'
import {escapeRegExp} from '../../helpers/variants'
import {test} from '../../studio-test'

const AUTHOR_SORT_KEY = 'studio.structure-tool.sort-order.author'

// `_updatedAt` has one-second precision and the list has no `_id` tiebreak, so edits must be
// further apart than that for the last-edited order to be deterministic.
const EDIT_SPACING_MS = 1_100

interface AuthorDraftFields {
  name: string
  role?: string
}

interface DocumentIdSource {
  getUniqueDocumentId: () => string
}

// A leading "!" sorts the names before the seeded authors, so the rows render in the virtualized
// list under both the name and the last-edited orderings.
function listedName(word: string, suffix: string): string {
  return `!${word} ${suffix}`
}

async function createAuthorDraft(
  sanityClient: SanityClient,
  idSource: DocumentIdSource,
  fields: AuthorDraftFields,
): Promise<string> {
  const documentId = idSource.getUniqueDocumentId()
  await createUniqueDocument(sanityClient, {
    _type: 'author',
    _id: `drafts.${documentId}`,
    ...fields,
  })
  return documentId
}

function containing(name: string): RegExp {
  return new RegExp(escapeRegExp(name))
}

function pause(milliseconds: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, milliseconds))
}

async function editDraftAfterPause(sanityClient: SanityClient, documentId: string) {
  await pause(EDIT_SPACING_MS)
  await sanityClient.patch(`drafts.${documentId}`).set({role: 'developer'}).commit()
}

async function touchDraftsInOrder(sanityClient: SanityClient, documentIds: string[]) {
  for (const documentId of documentIds) {
    // oxlint-disable-next-line no-await-in-loop -- each edit must land after the previous one
    await editDraftAfterPause(sanityClient, documentId)
  }
  await expect
    .poll(
      async () => {
        const updatedAts = await sanityClient.fetch<string[]>('*[_id in $ids]._updatedAt', {
          ids: documentIds.map((documentId) => `drafts.${documentId}`),
        })
        return new Set(updatedAts).size
      },
      {intervals: [500, 1_000, 2_000], timeout: 30_000},
    )
    .toBe(documentIds.length)
}

function documentListPane(page: Page) {
  return page.getByTestId('document-list-pane')
}

function documentRow(page: Page, documentId: string) {
  return documentListPane(page).locator(`a[data-pane-item-row][href*="${documentId}"]`)
}

function listSearchInput(page: Page) {
  return page.getByTestId('document-list-search').getByRole('combobox', {name: 'Search list'})
}

async function openAuthorList(page: Page) {
  await page.goto('/content/author')
  await expect(documentListPane(page)).toBeVisible()
}

async function chooseSortOrder(page: Page, sortOrderName: string) {
  await page.getByTestId('pane-context-menu-button').click()
  await page.getByRole('menuitem', {name: sortOrderName}).click()
}

async function waitUntilSearchable(sanityClient: SanityClient, word: string, count: number) {
  await expect
    .poll(
      () =>
        sanityClient.fetch<number>('count(*[_type == "author" && name match $prefix])', {
          prefix: `${word}*`,
        }),
      {intervals: [500, 1_000, 2_000], timeout: 30_000},
    )
    .toBe(count)
}

// The list's first fetch must already see the documents; they never arrive as listener events
async function waitUntilQueryable(sanityClient: SanityClient, ids: string[]) {
  await expect
    .poll(() => sanityClient.fetch<number>('count(*[_id in $ids])', {ids}), {
      intervals: [500, 1_000, 2_000],
      timeout: 30_000,
    })
    .toBe(ids.length)
}

test.describe('Document list content', () => {
  test('searching shows only the matching documents and clearing the search restores the list', async ({
    page,
    sanityClient,
    _testContext,
  }) => {
    const matchingWord = uniqueSearchWord()
    const otherWord = uniqueSearchWord()
    const matchingId = await createAuthorDraft(sanityClient, _testContext, {
      name: listedName(matchingWord, 'match'),
    })
    const otherId = await createAuthorDraft(sanityClient, _testContext, {
      name: listedName(otherWord, 'other'),
    })
    await waitUntilQueryable(sanityClient, [`drafts.${matchingId}`, `drafts.${otherId}`])
    await waitUntilSearchable(sanityClient, matchingWord, 1)

    await openAuthorList(page)
    await expect(documentRow(page, matchingId)).toBeVisible()
    await expect(documentRow(page, otherId)).toBeVisible()

    await listSearchInput(page).fill(matchingWord)

    await expect(documentRow(page, matchingId)).toBeVisible()
    await expect(documentRow(page, otherId)).toHaveCount(0)
    await expect(documentListPane(page).locator('[data-pane-item-row]')).toHaveCount(1)

    await listSearchInput(page).fill('')

    await expect(documentRow(page, otherId)).toBeVisible()
    await expect(documentRow(page, matchingId)).toBeVisible()
  })

  test.describe('sorting', () => {
    test.afterEach(async ({sanityClient}) => {
      await clearPreference(sanityClient, AUTHOR_SORT_KEY)
    })

    test('changing the sort order reorders the rows', async ({
      page,
      sanityClient,
      _testContext,
    }) => {
      const word = uniqueSearchWord()
      const [charlie, alpha, bravo] = ['charlie', 'alpha', 'bravo'].map((suffix) =>
        listedName(word, suffix),
      )
      const charlieId = await createAuthorDraft(sanityClient, _testContext, {name: charlie})
      const alphaId = await createAuthorDraft(sanityClient, _testContext, {name: alpha})
      const bravoId = await createAuthorDraft(sanityClient, _testContext, {name: bravo})
      await touchDraftsInOrder(sanityClient, [charlieId, alphaId, bravoId])

      await openAuthorList(page)
      const createdRows = documentListPane(page).locator('[data-pane-item-row]').filter({
        hasText: word,
      })

      await chooseSortOrder(page, 'Sort by Name')
      await expect(createdRows).toHaveText([alpha, bravo, charlie].map(containing))

      await chooseSortOrder(page, 'Sort by Last Edited')
      await expect(createdRows).toHaveText([bravo, alpha, charlie].map(containing))
    })
  })

  test('a draft created while the list is open appears without a reload and shows its draft status', async ({
    page,
    sanityClient,
    _testContext,
  }) => {
    const baselineId = await createAuthorDraft(sanityClient, _testContext, {
      name: listedName(uniqueSearchWord(), 'baseline'),
    })
    await waitUntilQueryable(sanityClient, [`drafts.${baselineId}`])
    await openAuthorList(page)
    await expect(documentRow(page, baselineId)).toBeVisible()

    const name = listedName(uniqueSearchWord(), 'live')
    const documentId = await createAuthorDraft(sanityClient, _testContext, {name})

    const row = documentRow(page, documentId)
    // A creation that lands while the listener reconnects is only fetched on the next mutation
    await row.waitFor({state: 'visible', timeout: 10_000}).catch((error: unknown) => {
      if (error instanceof errors.TimeoutError) {
        return sanityClient.patch(`drafts.${documentId}`).set({role: 'designer'}).commit()
      }
      throw error
    })
    await expect(row).toBeVisible({timeout: 30_000})
    await expect(row).toContainText(name)

    const statusIndicator = row.getByTestId('document-status-indicator')
    await expect(statusIndicator.locator('[data-status="draft"]')).toBeVisible()
    await expect(statusIndicator.locator('[data-status="published"]')).toHaveCount(0)
  })

  test('a row shows the title and subtitle from the schema preview config', async ({
    page,
    sanityClient,
    _testContext,
  }) => {
    const name = listedName(uniqueSearchWord(), 'preview')
    const documentId = await createAuthorDraft(sanityClient, _testContext, {
      name,
      role: 'developer',
    })
    await waitUntilQueryable(sanityClient, [`drafts.${documentId}`])

    await openAuthorList(page)

    const row = documentRow(page, documentId)
    await expect(row).toContainText(name)
    await expect(row).toContainText('Developer')
  })

  test('a document with a published version and a draft shows as one row with both statuses', async ({
    page,
    sanityClient,
    _testContext,
  }) => {
    const word = uniqueSearchWord()
    const documentId = _testContext.getUniqueDocumentId()
    await createUniqueDocument(sanityClient, {
      _type: 'author',
      _id: documentId,
      name: listedName(word, 'published'),
    })
    await createUniqueDocument(sanityClient, {
      _type: 'author',
      _id: `drafts.${documentId}`,
      name: listedName(word, 'edited'),
    })
    await waitUntilQueryable(sanityClient, [documentId, `drafts.${documentId}`])

    await openAuthorList(page)

    const row = documentRow(page, documentId)
    await expect(row).toHaveCount(1)
    await expect(row).toContainText(listedName(word, 'edited'))
    const statusIndicator = row.getByTestId('document-status-indicator')
    await expect(statusIndicator.locator('[data-status="draft"]')).toBeVisible()
    await expect(statusIndicator.locator('[data-status="published"]')).toBeVisible()
  })
})
