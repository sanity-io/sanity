import {expect, type Page} from '@playwright/test'
import {type SanityClient} from '@sanity/client'

import {createUniqueDocument} from '../../helpers/createUniqueDocument'
import {uniqueSearchWord} from '../../helpers/uniqueSearchWord'
import {test} from '../../studio-test'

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
  return new RegExp(name)
}

function documentListPane(page: Page) {
  return page.getByTestId('document-list-pane')
}

function documentRow(page: Page, documentId: string) {
  return documentListPane(page).locator(`a[data-pane-item-row][href*="${documentId}"]`)
}

function listSearchInput(page: Page) {
  return page.getByTestId('document-list-search').getByRole('textbox')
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

  test('changing the sort order reorders the rows', async ({page, sanityClient, _testContext}) => {
    const word = uniqueSearchWord()
    const [charlie, alpha, bravo] = ['charlie', 'alpha', 'bravo'].map((suffix) =>
      listedName(word, suffix),
    )
    await createAuthorDraft(sanityClient, _testContext, {name: charlie})
    await createAuthorDraft(sanityClient, _testContext, {name: alpha})
    await createAuthorDraft(sanityClient, _testContext, {name: bravo})

    await openAuthorList(page)
    const createdRows = documentListPane(page).locator('[data-pane-item-row]').filter({
      hasText: word,
    })

    await chooseSortOrder(page, 'Sort by Last Edited')
    await expect(createdRows).toHaveText([bravo, alpha, charlie].map(containing))

    await chooseSortOrder(page, 'Sort by Name')
    await expect(createdRows).toHaveText([alpha, bravo, charlie].map(containing))

    await chooseSortOrder(page, 'Sort by Last Edited')
    await expect(createdRows).toHaveText([bravo, alpha, charlie].map(containing))
  })

  test('a draft created while the list is open appears without a reload and shows its draft status', async ({
    page,
    sanityClient,
    _testContext,
  }) => {
    await openAuthorList(page)
    await expect(documentListPane(page).locator('[data-pane-item-row]').first()).toBeVisible()

    const name = listedName(uniqueSearchWord(), 'live')
    const documentId = await createAuthorDraft(sanityClient, _testContext, {name})

    const row = documentRow(page, documentId)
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

    await openAuthorList(page)

    const row = documentRow(page, documentId)
    await expect(row).toContainText(name)
    await expect(row).toContainText('Developer')
  })
})
