import {randomUUID} from 'node:crypto'

// oxlint-disable-next-line no-restricted-imports -- runs on its own pinned Playwright, without the e2e fixtures
import {expect, type Page, test} from '@playwright/test'

const workspace = `/${process.env.SANITY_E2E_WORKSPACE || 'older-browsers'}`

const browserVersions: Record<string, RegExp> = {
  'firefox-121': /^121\.0$/,
  'webkit-2024-01': /^17\.4$/,
}

let uncaughtErrors: string[] = []

test.beforeEach(({page}) => {
  uncaughtErrors = []
  page.on('pageerror', (error) => uncaughtErrors.push(error.message))
})

test.afterEach(() => {
  expect(uncaughtErrors).toEqual([])
})

test('runs the browser version the project names', ({browser}, testInfo) => {
  expect(browser.version()).toMatch(browserVersions[testInfo.project.name])
})

test('has the APIs the older browsers polyfills provide', async ({page}) => {
  await openStudio(page, '/content')
  expect(
    await page.evaluate(() => ({
      segmenter: typeof Intl.Segmenter,
      urlPattern: typeof URLPattern,
      abortSignalAny: typeof AbortSignal.any,
    })),
  ).toEqual({segmenter: 'function', urlPattern: 'function', abortSignalAny: 'function'})
})

test('creates, edits and publishes a document', async ({page}) => {
  await openStudio(page, `/content/book;${randomUUID()}`)
  const form = page.getByTestId('form-view')
  await expect(form).toBeVisible()
  // A new draft can flip editable for one render before it finishes connecting, so wait until
  // several reads in a row agree, like `createDraftDocument` in the main suite
  let editableReads = 0
  await expect
    .poll(
      async () => {
        editableReads = (await form.getAttribute('data-read-only')) === null ? editableReads + 1 : 0
        return editableReads
      },
      {timeout: 30_000, intervals: [100]},
    )
    .toBeGreaterThanOrEqual(3)

  const title = `Older browsers ${Date.now()}`
  await page.getByTestId('field-title').getByTestId('string-input').fill(title)
  await expect(page.getByTestId('document-panel-document-title')).toHaveText(title)

  await page.getByTestId('action-publish').click()
  await expect(page.getByTestId('pane-footer-document-status')).toContainText(/Published/i)
})

test('opens Presentation', async ({page}) => {
  await openStudio(page, '/presentation')
  await expect(page.getByTestId('presentation-root')).toBeVisible()
})

test('runs a query in Vision', async ({page}) => {
  await openStudio(page, '/vision')
  const queryEditor = page.getByTestId('vision-query-editor').locator('.cm-content')
  await expect(queryEditor).toHaveAttribute('contenteditable', 'true')
  await queryEditor.click()
  await page.keyboard.type('count(*)')
  await page.getByTestId('vision-fetch-button').click()
  await expect(page.getByTestId('vision-result')).toContainText(/\d/)
})

for (const [scheme, system] of [
  ['dark', 'light'],
  ['light', 'dark'],
] as const) {
  test(`a ${scheme} appearance renders ${scheme} when the system prefers ${system}`, async ({
    page,
  }) => {
    await page.emulateMedia({colorScheme: system})
    await page.addInitScript((value) => {
      localStorage.setItem('sanityStudio:ui:colorScheme', value)
    }, scheme)
    await openStudio(page, '/content')
    // The page background comes from `light-dark()`, which the build lowers for these browsers
    await expect.poll(() => bodyScheme(page)).toBe(scheme)
  })
}

async function openStudio(page: Page, path: string) {
  // `load` can take longer than the timeout in Firefox on CI, as in the main suite's `goto`
  await page.goto(`${workspace}${path}`, {waitUntil: 'domcontentloaded'})
  await expect(page.getByTestId('studio-navbar')).toBeVisible()
}

function bodyScheme(page: Page): Promise<'light' | 'dark' | 'transparent'> {
  return page.evaluate(() => {
    const [r, g, b, a = 1] = getComputedStyle(document.body)
      .backgroundColor.match(/[\d.]+/g)!
      .map(Number)
    if (a === 0) return 'transparent'
    return 0.2126 * r + 0.7152 * g + 0.0722 * b < 128 ? 'dark' : 'light'
  })
}
