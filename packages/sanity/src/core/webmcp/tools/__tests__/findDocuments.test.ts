import {describe, expect, test} from 'vitest'

import {createFindDocumentsTool} from '../findDocuments'
import {callTool, createTestDocument, createToolTestRuntime} from './createToolTestRuntime'

describe('studio_find_documents', () => {
  test('returns ids, titles and what exists of each document', async () => {
    const {runtime} = createToolTestRuntime({
      searchHits: [
        {_id: 'article-1', _type: 'article'},
        {_id: 'article-2', _type: 'article'},
      ],
    })

    expect(await callTool(createFindDocumentsTool, runtime, {query: 'title'})).toEqual({
      version: 'drafts',
      documents: [
        {
          documentId: 'article-1',
          type: 'article',
          title: 'Draft title',
          subtitle: 'Ada',
          hasDraft: true,
          isPublished: true,
        },
        {
          documentId: 'article-2',
          type: 'article',
          title: 'Only published',
          hasDraft: false,
          isPublished: true,
        },
      ],
    })
  })

  test('searches what the user has selected, and only the given type', async () => {
    const {runtime, search} = createToolTestRuntime({
      perspective: {bundle: 'rASAP', perspectiveStack: ['rASAP', 'drafts']},
    })
    await callTool(createFindDocumentsTool, runtime, {query: 'title', type: 'article'})

    expect(search).toHaveBeenCalledWith(
      expect.any(String),
      expect.objectContaining({__types: ['article'], __rawQuery: 'title'}),
      expect.objectContaining({perspective: ['rASAP', 'drafts']}),
    )
  })

  test('returns only documents in a release given as version', async () => {
    const {runtime, search} = createToolTestRuntime({
      searchHits: [{_id: 'versions.rASAP.article-1', _type: 'article'}],
    })
    const result = await callTool(createFindDocumentsTool, runtime, {version: 'rASAP'})

    expect(result).toMatchObject({
      version: 'rASAP',
      documents: [{documentId: 'article-1', title: 'Release title'}],
    })
    expect(search).toHaveBeenCalledWith(
      expect.stringContaining('sanity::partOfRelease($releaseId)'),
      expect.objectContaining({releaseId: 'rASAP'}),
      expect.objectContaining({perspective: 'raw'}),
    )
  })

  test('returns a document whose preview fails', async () => {
    const {runtime} = createToolTestRuntime({searchHits: [{_id: 'broken-1', _type: 'broken'}]})

    expect(await callTool(createFindDocumentsTool, runtime)).toMatchObject({
      documents: [{documentId: 'broken-1', title: null, previewError: {code: 'PREVIEW_FAILED'}}],
    })
  })

  test('offers the next page within the default length', async () => {
    const documents = Array.from({length: 11}, (_, index) =>
      createTestDocument(`author-${index}`, 'author', {name: `${index} ${'x'.repeat(200)}`}),
    )
    const {runtime} = createToolTestRuntime({documents, searchHits: documents})
    const result = await callTool(createFindDocumentsTool, runtime)

    expect(JSON.stringify(result).length).toBeLessThanOrEqual(1500)
    expect(result).toHaveProperty('nextOffset', expect.any(Number))
    expect(await callTool(createFindDocumentsTool, runtime, {offset: 10})).toMatchObject({
      documents: [{documentId: 'author-10'}],
    })
  })

  test.each([
    [{version: 'rUnknown'}, 'NOT_FOUND'],
    [{type: 'post'}, 'INVALID_INPUT'],
    [{offset: -1}, 'INVALID_INPUT'],
  ])('rejects %o', async (input, code) => {
    const {runtime, search} = createToolTestRuntime()

    expect(await callTool(createFindDocumentsTool, runtime, input)).toMatchObject({
      isError: true,
      code,
    })
    expect(search).not.toHaveBeenCalled()
  })
})
