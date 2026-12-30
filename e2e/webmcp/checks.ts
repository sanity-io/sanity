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

/** A recording slows every call down, and the search index needs a moment. */
const POLL_TIMEOUT_MS = 30_000

const getContext = async (tools: PageToolClient): Promise<unknown> =>
  (await tools.callTool('studio_get_context', {})).output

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
    name: 'returns the open document and the field focused last',
    tool: 'studio_get_context',
    run: async ({tools, page, fixture}) => {
      await getNameInput(page).focus()
      await expect
        .poll(() => getContext(tools), {timeout: POLL_TIMEOUT_MS})
        .toMatchObject({
          perspective: 'drafts',
          tool: {name: 'structure'},
          openDocuments: [
            {
              documentId: fixture.documentId,
              type: 'author',
              version: 'drafts',
              focusedPath: 'name',
            },
          ],
        })
    },
  },
  {
    name: 'lists document types, and describes the fields of one',
    tool: 'studio_describe_schema',
    run: async ({tools}) => {
      const list = await tools.callTool('studio_describe_schema', {})
      expect(list.output).toMatchObject({types: expect.any(Array), nextOffset: expect.any(Number)})
      const {status, output} = await tools.callTool('studio_describe_schema', {type: 'author'})
      assert.equal(status, 'Completed')
      expect(output).toMatchObject({
        fields: expect.arrayContaining([expect.objectContaining({name: 'name', type: 'string'})]),
      })
    },
  },
  {
    name: 'returns an error for an unknown type',
    tool: 'studio_describe_schema',
    run: async ({tools}) => {
      const {output} = await tools.callTool('studio_describe_schema', {type: 'doesNotExist'})
      assert.partialDeepStrictEqual(output, {isError: true, code: 'INVALID_INPUT'})
    },
  },
  {
    name: 'finds a recently edited draft with its preview title',
    tool: 'studio_find_documents',
    run: async ({tools, fixture}) => {
      await expect
        .poll(
          async () => (await tools.callTool('studio_find_documents', {type: 'author'})).output,
          {timeout: POLL_TIMEOUT_MS},
        )
        .toMatchObject({
          documents: expect.arrayContaining([
            expect.objectContaining({
              documentId: fixture.documentId,
              title: fixture.initialName,
              hasDraft: true,
              isPublished: false,
            }),
          ]),
        })
    },
  },
  {
    name: 'reads the open draft, with its revision and preview title',
    tool: 'studio_get_document',
    run: async ({tools, fixture}) => {
      const {status, output} = await tools.callTool('studio_get_document', {
        documentId: fixture.documentId,
      })
      assert.equal(status, 'Completed')
      assert.partialDeepStrictEqual(output, {
        documentId: fixture.documentId,
        type: 'author',
        version: 'drafts',
        revision: (await fixture.readDraft())?._rev,
        title: fixture.initialName,
        hasUnsavedChanges: false,
        versions: [],
        validation: [],
        fields: {name: fixture.initialName},
      })
    },
  },
  {
    name: 'returns an error for a missing document',
    tool: 'studio_get_document',
    run: async ({tools, fixture}) => {
      const {output} = await tools.callTool('studio_get_document', {
        documentId: `${fixture.documentId}-missing`,
      })
      assert.partialDeepStrictEqual(output, {isError: true, code: 'NOT_FOUND'})
    },
  },
  {
    name: 'opens a document beside the preview, and then in the editor at a field',
    tool: 'studio_open',
    run: async ({tools, fixture}) => {
      const {documentId} = fixture
      const preview = await tools.callTool('studio_open', {documentId, preview: true})
      assert.partialDeepStrictEqual(preview.output, {documentId, isVisible: true})
      expect(await getContext(tools)).toMatchObject({tool: {name: 'presentation'}})

      const editor = await tools.callTool('studio_open', {documentId, preview: false, path: 'bio'})
      assert.partialDeepStrictEqual(editor.output, {documentId, path: 'bio', isVisible: true})
      await expect
        .poll(() => getContext(tools), {timeout: POLL_TIMEOUT_MS})
        .toMatchObject({
          tool: {name: 'structure'},
          openDocuments: [{documentId, focusedPath: 'bio'}],
        })
    },
  },
  {
    name: 'switches to the published version and back',
    tool: 'studio_open',
    run: async ({tools}) => {
      const published = await tools.callTool('studio_open', {version: 'published'})
      assert.deepEqual(published.output, {version: 'published', isSelected: true})
      expect(await getContext(tools)).toMatchObject({perspective: 'published'})
      const drafts = await tools.callTool('studio_open', {version: 'drafts'})
      assert.deepEqual(drafts.output, {version: 'drafts', isSelected: true})
      expect(await getContext(tools)).toMatchObject({perspective: 'drafts'})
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
  {
    name: 'lists the demo capabilities, with the document and the required field as input',
    tool: 'request_review',
    run: async ({tools}) => {
      const listed = await tools.listTools()
      const names = listed.map(({name}) => name)
      for (const name of ['archive_article', 'set_legal_note', 'publish_article']) {
        assert.ok(names.includes(name), `The page does not list "${name}"`)
      }
      assert.partialDeepStrictEqual(
        listed.find(({name}) => name === 'request_review'),
        {
          inputSchema: {required: ['documentId', 'reviewer']},
        },
      )
    },
  },
  {
    name: 'runs a capability that has no button, and applies the default input',
    tool: 'find_missing_legal_notes',
    run: async ({tools, fixture}) => {
      const missing = await fixture.createArticle({title: 'WebMCP missing'}, {isPublished: true})
      const present = await fixture.createArticle(
        {title: 'WebMCP present', legalNote: 'Not advice'},
        {isPublished: true},
      )
      const {status, output} = await tools.callTool('find_missing_legal_notes', {})
      assert.equal(status, 'Completed')
      const result = JSON.stringify(output)
      assert.ok(result.includes(missing), result)
      assert.ok(!result.includes(present), result)

      assert.partialDeepStrictEqual(
        (await tools.callTool('find_missing_legal_notes', {limit: 0})).output,
        {isError: true, code: 'INVALID_INPUT'},
      )
    },
  },
  {
    name: 'saves the request, which then locks the legal note for `set_legal_note`',
    tool: 'request_review',
    run: async ({tools, fixture}) => {
      const documentId = await fixture.createArticle({title: 'WebMCP review'})
      const requested = await tools.callTool('request_review', {documentId, reviewer: 'sam'})
      // Read once, without retries: the tool promises that the change is saved when it resolves
      const draft = await fixture.readDraft(documentId)
      assert.partialDeepStrictEqual(draft, {reviewStatus: 'requested', reviewer: 'sam'})
      assert.deepEqual(requested.output, {
        status: 'completed',
        result: {reviewStatus: 'requested', reviewer: 'sam', revision: draft?._rev},
      })

      const refused = await tools.callTool('set_legal_note', {documentId, note: 'Not advice'})
      assert.partialDeepStrictEqual(refused.output, {isError: true, code: 'READ_ONLY_FIELD'})
      assert.equal((await fixture.readDraft(documentId))?._rev, draft?._rev)
    },
  },
  {
    name: 'needs a reason from agents, then archives once the user confirms',
    tool: 'archive_article',
    run: async ({tools, page, fixture}) => {
      const documentId = await fixture.createArticle({title: 'WebMCP archive'})
      const refused = await tools.callTool('archive_article', {documentId})
      assert.partialDeepStrictEqual(refused.output, {isError: true, code: 'REASON_REQUIRED'})

      const call = tools.callTool('archive_article', {documentId, reason: 'Outdated'})
      const dialog = page.getByTestId('webmcp-confirmation')
      await expect(dialog).toContainText('Outdated')
      assert.equal((await fixture.readDraft(documentId))?.archived, undefined)
      await dialog.getByTestId('confirm-button').click()

      assert.partialDeepStrictEqual((await call).output, {
        status: 'completed',
        result: {archived: true},
      })
      assert.partialDeepStrictEqual(await fixture.readDraft(documentId), {
        archived: true,
        archiveReason: 'Outdated',
      })
    },
  },
]
