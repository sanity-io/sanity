import {expect, type Request} from '@playwright/test'

import {clearPreference, isPreferenceWrite} from '../../helpers/preferences'
import {test} from '../../studio-test'

const SORT_KEY = 'studio.structure-tool.sort-order.author'
const LATE_LISTENER_GRACE_MS = 2_000

function isListenRequest(request: Request): boolean {
  return request.url().includes('data/listen')
}

function isAuthorListListener(url: string): boolean {
  const decodedUrl = decodeURIComponent(url)
  return decodedUrl.includes('listen-search-query') && decodedUrl.includes('"author"')
}

test(`navigating between document type lists does not leak listener connections`, async ({
  page,
  browserName,
  sanityClient,
}) => {
  // For now, only test in other browsers except firefox due to flakiness in Firefox with the requests
  test.skip(browserName === 'firefox')
  // The sort below only writes when it changes the stored one
  await clearPreference(sanityClient, SORT_KEY)

  await page.goto('/content')

  const openListenerUrls = new Map<string, number>()

  function trackListener(request: Request, change: 1 | -1) {
    if (isListenRequest(request)) {
      const url = request.url()
      openListenerUrls.set(url, (openListenerUrls.get(url) ?? 0) + change)
    }
  }

  // Playwright reports a cancelled EventSource as a failed request
  page.on('request', (request) => trackListener(request, 1))
  page.on('requestfailed', (request) => trackListener(request, -1))
  page.on('requestfinished', (request) => trackListener(request, -1))

  // A leaked listener shares its URL with the one that replaced it. Counting all connections
  // instead would also count unrelated ones, such as the edit state a hovered row preloads.
  function duplicatedListenerUrls(): string[] {
    return [...openListenerUrls].filter(([, count]) => count > 1).map(([url]) => url)
  }

  async function expectNoDuplicatedListeners() {
    await expect.poll(duplicatedListenerUrls, {timeout: 30_000}).toEqual([])
    await page.waitForTimeout(LATE_LISTENER_GRACE_MS)
    expect(duplicatedListenerUrls()).toEqual([])
  }

  async function openTypeList(typeTitle: 'Author' | 'Book') {
    const typeName = typeTitle.toLowerCase()
    await page.getByTestId(`pane-item-${typeTitle}`).click()
    await expect(page.locator(`#${typeName}-${typeName}-0`)).toBeVisible()
    await expect(page.getByTestId('document-list-pane')).toBeVisible()
  }

  await expect(page.getByTestId('structure-tool-list-pane')).toBeVisible()

  // Scroll to the end of the list, where the Author item lives. The list is virtualized, so a
  // fixed offset stops reaching it whenever a type is added to the test studio structure.
  await page.evaluate(() => {
    const list = document.querySelector('[data-testid="pane-content"] > *:first-of-type')
    list?.scrollTo(0, list.scrollHeight)
  })

  // NOTE: clicks are intentionally not `force: true`: a forced click dispatches
  // at the resolved coordinates without hit-testing, so it can silently land on
  // an overlay (and never navigate) while the panes are still settling. The
  // regular click waits for the item to actually receive pointer events.
  // The preference waiter gets an explicit generous timeout: its clock starts at
  // creation (which must precede the triggering click), and the default 10s
  // has proven too tight when the staging API is slow.
  const preferenceWrite = page.waitForResponse(
    (response) => isPreferenceWrite(response, SORT_KEY),
    {
      timeout: 30000,
    },
  )

  await openTypeList('Author')
  await expect
    .poll(() =>
      [...openListenerUrls].some(([url, count]) => count > 0 && isAuthorListListener(url)),
    )
    .toBe(true)
  await expectNoDuplicatedListeners()

  // A sort change rebuilds the list query, which must close its old listener
  await page.getByTestId('pane-context-menu-button').click()
  await page.getByRole('menuitem', {name: 'Sort by Name'}).click()
  await preferenceWrite
  await expectNoDuplicatedListeners()

  await openTypeList('Book')
  await expectNoDuplicatedListeners()

  await openTypeList('Author')
  await expectNoDuplicatedListeners()

  await openTypeList('Book')
  await expectNoDuplicatedListeners()
})
