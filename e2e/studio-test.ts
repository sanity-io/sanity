// oxlint-disable-next-line no-restricted-imports
import {expect, test as baseTest} from '@playwright/test'
import {createClient, type SanityClient} from '@sanity/client'
import {uuid} from '@sanity/uuid'

import {captureStudioDiagnosticsOnFailure} from './helpers/failureDiagnostics'
import {watchForStudioErrors} from './helpers/studioErrors'

class _TestSanityContext {
  documentIds: Set<string>

  constructor() {
    this.documentIds = new Set<string>()
  }

  getUniqueDocumentId(): string {
    const documentId = uuid()

    this.documentIds.add(documentId)

    return documentId
  }

  addId(id: string): void {
    this.documentIds.add(id)
  }

  // TODO: confirm we want this teardown, datasets are at the end, deleted (not in main), persisting the document could help us debug
  async teardown(sanityClient: SanityClient): Promise<void> {
    // The `context` fixture sets this up for every test, and most tests create no document.
    if (this.documentIds.size === 0) return
    await sanityClient.delete({
      query: '*[_id in $ids]',
      params: {ids: [...this.documentIds].flatMap((id) => [id, `drafts.${id}`])},
    })
  }
}

interface SanityFixtures {
  /**
   * This provides a Sanity client that can be used to interact with Sanity.
   *
   * @example
   * ```ts
   * function getRemoteValue() {
   *  return sanityClient
   *    .getDocument(`drafts.${documentId}`)
   *    .then((doc) => (doc ? doc.simple : null))
   * }
   *```
   */
  sanityClient: SanityClient
  /**
   * @internal
   */
  _testContext: _TestSanityContext
  /**
   * This fixture is used to create a new document in the dataset.
   * It will create a new document with a unique name and return the document.
   * It also navigates to the document given the path
   *
   * @example
   * ```ts
   * const documentId = await createDraftDocument('/test/content/input-ci;textsTest')
   * ```
   */
  createDraftDocument: (navigationPath: string) => Promise<string>
  /**
   * Auto fixture that attaches a Studio diagnostics report
   * (`studio-diagnostics.json`) to failed test attempts, so CI artifacts show
   * how the Sanity API behaved from the failing browser.
   *
   * @internal
   */
  _failureDiagnostics: void
}

export const test = baseTest.extend<SanityFixtures>({
  // `_testContext` comes first so that it is set up before the browser context and deletes the
  // drafts of the test only after the context has closed every page: a studio that still shows a
  // draft reacts to its deletion, and edits it has not saved yet fail to rebase onto it.
  async context({_testContext, context}, _use) {
    await _use(context)
  },
  // Extends the goto function to preserve the base pathname if it exists in the baseURL
  // This is used to ensure the navigation goes to the correct workspace.
  async page({page, context, baseURL}, _use) {
    const studioErrors = await watchForStudioErrors(context)

    const originalGoto = page.goto.bind(page)
    const baseUrl = new URL(baseURL || '')
    const basePath = baseUrl.pathname

    page.goto = async (url, options) => {
      if (typeof url === 'string' && url.startsWith('/')) {
        url = `${baseUrl.origin}${basePath}${url}`
      }
      // Default to `domcontentloaded` rather than Playwright's default of `load`.
      //
      // The studio loads many subresources after the initial HTML is parsed
      // (code-split chunks, workspace/auth/config fetches against the staging
      // API, fonts, etc). On Firefox under CI load, the full `load` event
      // frequently takes longer than the 60s test timeout, producing
      // `page.originalGoto: Test timeout of 60000ms exceeded` flakes.
      //
      // Every caller already blocks on an explicit readiness signal after
      // navigating (e.g. `[data-testid="form-view"]` via `createDraftDocument`,
      // or an `expect(...).toBeVisible()` assertion), so waiting for `load`
      // here adds latency without making the tests any more correct.
      //
      // Callers that genuinely need `load` / `networkidle` can still opt in
      // by passing `{waitUntil: 'load'}` explicitly.
      return await originalGoto(url, {waitUntil: 'domcontentloaded', ...options})
    }

    // Block the free trial dialog API to prevent overlay from intercepting clicks
    await page.route('**/journey/trial**', (route) =>
      route.fulfill({status: 200, contentType: 'application/json', body: 'null'}),
    )

    await _use(page)

    await studioErrors.flush()
  },
  async createDraftDocument({page, _testContext}, _use) {
    async function createDraftDocument(navigationPath: string) {
      const id = _testContext.getUniqueDocumentId()

      await page.goto(`${navigationPath};${id}`)
      const formView = page.locator('[data-testid="form-view"]')
      await formView.waitFor({state: 'visible', timeout: 30_000})

      // Require the form to stay editable across consecutive polls: a brand-new
      // draft can briefly flip editable on a cached snapshot before reverting to
      // read-only while it finishes connecting, and a plain `waitFor` would latch
      // onto that transient render and return while controls are still disabled.
      let consecutiveEditableReads = 0
      await expect
        .poll(
          async () => {
            const readOnly = await formView.getAttribute('data-read-only')
            consecutiveEditableReads = readOnly === null ? consecutiveEditableReads + 1 : 0
            return consecutiveEditableReads
          },
          {timeout: 30_000, intervals: [100]},
        )
        .toBeGreaterThanOrEqual(3)

      return id
    }

    await _use(createDraftDocument)
  },

  _failureDiagnostics: [
    async ({page}, _use, testInfo) => {
      await _use()

      await captureStudioDiagnosticsOnFailure(page, testInfo)
    },
    {auto: true},
  ],

  async _testContext({sanityClient}, _use) {
    const _testContext = new _TestSanityContext()

    await _use(_testContext)

    // Cleanup
    await _testContext.teardown(sanityClient)
  },

  // oxlint-disable-next-line no-empty-pattern
  async sanityClient({}, _use) {
    const client = createClient({
      projectId: process.env.SANITY_E2E_PROJECT_ID,
      dataset: process.env.SANITY_E2E_DATASET,
      token: process.env.SANITY_E2E_SESSION_TOKEN,
      useCdn: false,
      apiVersion: '2021-08-31',
      apiHost: 'https://api.sanity.work',
    })

    await _use(client)
  },
})
