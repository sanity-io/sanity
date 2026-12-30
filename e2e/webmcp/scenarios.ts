import assert from 'node:assert/strict'

import {type BrowserContext, expect, type Page} from '@playwright/test'

import {CONTROL_WORKSPACE_PATH, STUDIO_TOOL_PREFIX, WORKSPACE_PATH} from './config'
import {type Fixture} from './dataset'
import {type McpConnection} from './mcpClient'
import {
  callToolInPage,
  hideModelContext,
  installToolManager,
  readRegisteredNames,
} from './scenarioScripts'
import {getNameInput, openDocument} from './studio'

export interface ScenarioContext {
  /** A new context without init scripts or open pages. */
  context: BrowserContext
  mcp: McpConnection
  fixture: Fixture
}

/** A check that needs a browser, page or session of its own. */
export interface Scenario {
  name: string
  run: (context: ScenarioContext) => Promise<void>
}

const CONTEXT_TOOL = 'studio_get_context'
/** Sorted by name. */
const STUDIO_TOOLS = [
  'studio_describe_schema',
  'studio_find_documents',
  CONTEXT_TOOL,
  'studio_get_document',
  'studio_open',
]
const TIMEOUT_MS = 30_000

const filterStudioTools = (names: string[]): string[] =>
  names.filter((name) => name.startsWith(STUDIO_TOOL_PREFIX)).toSorted()

const listStudioTools = async (mcp: McpConnection, page: Page): Promise<string[]> => {
  const tools = await (await mcp.forPage(page.url())).listTools()
  return filterStudioTools(tools.map(({name}) => name))
}

const expectStudioTools = (mcp: McpConnection, page: Page, names: string[]) =>
  expect.poll(() => listStudioTools(mcp, page), {timeout: TIMEOUT_MS}).toEqual(names)

const expectContextTool = async (mcp: McpConnection, page: Page) => {
  const {status, output} = await (await mcp.forPage(page.url())).callTool(CONTEXT_TOOL, {})
  assert.equal(status, 'Completed')
  assert.partialDeepStrictEqual(output, {workspace: {basePath: WORKSPACE_PATH}})
}

const switchWorkspace = async (page: Page, path: string) => {
  await page.locator('#workspace-menu').click()
  await page.locator(`a[role="menuitem"][href="${path}"]`).click()
  await page.waitForURL((url) => url.pathname.startsWith(path))
  await expect(page.getByTestId('studio-navbar')).toBeVisible({timeout: TIMEOUT_MS})
}

export const scenarios: Scenario[] = [
  {
    name: 'only `document.modelContext`: a tool runs, and bad input gives the error shape',
    run: async ({context, mcp, fixture}) => {
      const page = await openDocument(context, WORKSPACE_PATH, fixture.documentId)
      await expectStudioTools(mcp, page, STUDIO_TOOLS)
      await expectContextTool(mcp, page)

      const result = await page.evaluate(callToolInPage, {name: CONTEXT_TOOL, input: []})
      assert.deepEqual(typeof result === 'string' ? JSON.parse(result) : result, {
        isError: true,
        code: 'INVALID_INPUT',
        message: 'The input must be an object',
      })
    },
  },
  {
    name: 'only `window.toolManager` (test double): a tool runs',
    run: async ({context, mcp, fixture}) => {
      await context.addInitScript(installToolManager, {keepModelContext: false})
      const page = await openDocument(context, WORKSPACE_PATH, fixture.documentId)
      await expectStudioTools(mcp, page, STUDIO_TOOLS)
      await expectContextTool(mcp, page)
      assert.deepEqual(
        filterStudioTools(await page.evaluate(readRegisteredNames, '__toolManagerNames')),
        STUDIO_TOOLS,
      )
    },
  },
  {
    name: 'both APIs: each tool is listed once, and registered with `window.toolManager` only',
    run: async ({context, mcp, fixture}) => {
      await context.addInitScript(installToolManager, {keepModelContext: true})
      const page = await openDocument(context, WORKSPACE_PATH, fixture.documentId)
      await expectStudioTools(mcp, page, STUDIO_TOOLS)
      await expectContextTool(mcp, page)

      assert.deepEqual(
        filterStudioTools(await page.evaluate(readRegisteredNames, '__toolManagerNames')),
        STUDIO_TOOLS,
      )
      const modelContextNames = await page.evaluate(readRegisteredNames, '__modelContextNames')
      // The test Studio's own plugin registers here, which shows that the double sees the calls
      assert.ok(modelContextNames.includes('get_document'))
      assert.deepEqual(filterStudioTools(modelContextNames), [])
    },
  },
  {
    name: 'switching to a workspace without WebMCP removes the tools, and switching back adds them',
    run: async ({context, mcp, fixture}) => {
      const page = await openDocument(context, WORKSPACE_PATH, fixture.documentId)
      await expectStudioTools(mcp, page, STUDIO_TOOLS)
      await page.evaluate(() => document.documentElement.setAttribute('data-same-page', ''))

      await switchWorkspace(page, CONTROL_WORKSPACE_PATH)
      await expectStudioTools(mcp, page, [])
      await switchWorkspace(page, WORKSPACE_PATH)
      await expectStudioTools(mcp, page, STUDIO_TOOLS)

      await expect(page.locator('html')).toHaveAttribute('data-same-page', '')
    },
  },
  {
    name: 'signing out removes the tools',
    run: async ({context, mcp, fixture}) => {
      // Signing out for real would end the session of everyone who uses this token
      const logoutRequests: string[] = []
      await context.route(/\/auth\/logout/, async (route) => {
        logoutRequests.push(route.request().method())
        await route.fulfill({
          status: 200,
          headers: {
            'access-control-allow-origin': new URL(page.url()).origin,
            'access-control-allow-credentials': 'true',
            'access-control-allow-headers': '*, authorization',
          },
          json: {ok: true},
        })
      })
      const page = await openDocument(context, WORKSPACE_PATH, fixture.documentId)
      await expectStudioTools(mcp, page, STUDIO_TOOLS)

      await page.locator('#user-menu').click()
      await page.getByText('Sign out').click()

      await expect(page.getByTestId('studio-navbar')).toBeHidden({timeout: TIMEOUT_MS})
      await expectStudioTools(mcp, page, [])
      assert.ok(logoutRequests.length > 0, 'The sign-out request was not intercepted')
    },
  },
  {
    name: 'the Studio works in a browser without WebMCP',
    run: async ({context, fixture}) => {
      const pageErrors: string[] = []
      await context.addInitScript(hideModelContext)
      context.on('weberror', (webError) => pageErrors.push(webError.error().message))
      const page = await openDocument(context, WORKSPACE_PATH, fixture.documentId)
      await expect(getNameInput(page)).toBeEditable()
      assert.deepEqual(pageErrors, [])
    },
  },
]
