import assert from 'node:assert/strict'

import {expect, type Page} from '@playwright/test'

import {WORKSPACE_PATH} from './config'
import {type Fixture} from './dataset'
import {type PageToolClient} from './mcpClient'
import {getNameInput} from './studio'

export interface CheckContext {
  tools: PageToolClient
  page: Page
  fixture: Fixture
}

export interface Check {
  name: string
  /** The tool under test. The runner asserts that the page lists it before it calls `run`. */
  tool: string
  run: (context: CheckContext) => Promise<void>
}

/** Checks run in order against one document. */
export const checks: Check[] = [
  {
    name: 'returns the workspace the Studio has open',
    tool: 'studio_get_context',
    run: async ({tools}) => {
      const {status, output} = await tools.callTool('studio_get_context', {})
      assert.equal(status, 'Completed')
      // The workspace at `/test` has no name of its own, so the Studio calls it `default`
      assert.partialDeepStrictEqual(output, {
        workspace: {name: 'default', basePath: WORKSPACE_PATH, dataset: 'test'},
      })
    },
  },
  {
    name: 'returns the document the Studio has open',
    tool: 'get_document',
    run: async ({tools, fixture}) => {
      const {status, output} = await tools.callTool('get_document', {
        documentId: fixture.documentId,
      })
      assert.equal(status, 'Completed')
      assert.partialDeepStrictEqual(output, {
        _id: `drafts.${fixture.documentId}`,
        _type: 'author',
        name: fixture.initialName,
      })
    },
  },
  {
    name: 'changes the dataset and the open form, and leaves the published document alone',
    tool: 'set_string_field',
    run: async ({tools, page, fixture}) => {
      const value = `WebMCP after ${Date.now()}`
      await expect(getNameInput(page)).toHaveValue(fixture.initialName)
      const {status, output} = await tools.callTool('set_string_field', {
        documentId: fixture.documentId,
        field: 'name',
        value,
      })
      // Read once, without retries: the tool promises that the change is saved when it resolves
      const draft = await fixture.readDraft()
      assert.equal(status, 'Completed')
      assert.deepEqual(output, {
        documentId: fixture.documentId,
        field: 'name',
        previousValue: fixture.initialName,
        value,
      })
      assert.equal(draft?.name, value)
      assert.equal(await fixture.readPublished(), undefined)
      await expect(getNameInput(page)).toHaveValue(value)
    },
  },
  {
    name: 'rejects an unknown field and changes nothing',
    tool: 'set_string_field',
    run: async ({tools, fixture}) => {
      const before = await fixture.readDraft()
      const {status, error} = await tools.callTool('set_string_field', {
        documentId: fixture.documentId,
        field: 'doesNotExist',
        value: 'x',
      })
      assert.equal(status, 'Error')
      assert.match(error ?? '', /"doesNotExist" is not a string field of type "author"/)
      assert.equal((await fixture.readDraft())?._rev, before?._rev)
    },
  },
  {
    name: 'rejects a missing document',
    tool: 'get_document',
    run: async ({tools, fixture}) => {
      const {status, error} = await tools.callTool('get_document', {
        documentId: `${fixture.documentId}-missing`,
      })
      assert.equal(status, 'Error')
      assert.match(error ?? '', /was not found/)
    },
  },
  {
    name: 'runs a consequential capability only after the user confirms, and tells them it ran',
    tool: 'demo_confirm',
    run: async ({tools, page}) => {
      const input = {message: 'Hello <b>there</b>', sendAt: '2027-01-05T09:00:00Z'}
      const call = tools.callTool('demo_confirm', input)
      const dialog = page.getByTestId('webmcp-confirmation')
      await expect(dialog).toContainText(input.message)
      await expect(dialog).toContainText(/2027.*(UTC|GMT|[A-Z]{3,4})/)
      // Someone who is typing must not answer by accident
      await page.keyboard.press('Enter')
      await expect(dialog).toBeVisible()
      await dialog.getByTestId('confirm-button').click()

      const {status, output} = await call
      assert.equal(status, 'Completed')
      assert.deepEqual(output, {status: 'completed', result: input})
      await expect(dialog).toBeHidden()
      await expect(page.getByText('An agent ran “Try the confirmation”')).toBeVisible()
    },
  },
  {
    name: 'reports that the user declined',
    tool: 'demo_confirm',
    run: async ({tools, page}) => {
      const call = tools.callTool('demo_confirm', {message: 'Hello'})
      await page.getByTestId('webmcp-confirmation').getByTestId('cancel-button').click()

      assert.partialDeepStrictEqual((await call).output, {isError: true, code: 'USER_DECLINED'})
    },
  },
]
