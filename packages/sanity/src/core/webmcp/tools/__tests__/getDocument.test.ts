import {of} from 'rxjs'
import {afterEach, describe, expect, test} from 'vitest'

import {observableCache} from '../../../releases/hooks/useDocumentVersions'
import {createGetDocumentTool} from '../getDocument'
import {
  callTool,
  createPresentationTool,
  createTestDocument,
  createToolTestRuntime,
  createValidationMarker,
} from './createToolTestRuntime'

describe('studio_get_document', () => {
  // The module keeps versions by document id for a second after the last read
  afterEach(() => observableCache.clear())

  test('returns the document with everything around it', async () => {
    const {runtime} = createToolTestRuntime({
      isSaved: false,
      validation: [createValidationMarker(['title'], 'Too short')],
      tools: [
        createPresentationTool({
          previewUrl: '/',
          resolve: {
            locations: {
              article: {
                select: {title: 'title'},
                resolve: (value) => ({locations: [{title: value?.title, href: '/news/one'}]}),
              },
            },
          },
        }),
      ],
    })

    expect(await callTool(createGetDocumentTool, runtime, {documentId: 'article-1'})).toEqual({
      documentId: 'article-1',
      type: 'article',
      version: 'drafts',
      revision: 'rev-drafts.article-1',
      title: 'Draft title',
      hasUnsavedChanges: true,
      versions: [
        {version: 'published'},
        {version: 'rASAP', title: 'active asap Release', state: 'active'},
      ],
      locations: [{title: 'Draft title', href: '/news/one'}],
      validation: [{level: 'error', path: 'title', message: 'Too short'}],
      fields: {
        title: 'Draft title',
        author: {_type: 'reference', _ref: 'author-1'},
        content: [{_type: 'hero', _key: 'a', heading: 'Hello'}],
      },
    })
  })

  test.each([
    [{documentId: 'article-2'}, {version: 'drafts', valuesFrom: 'published'}],
    [
      {documentId: 'article-1', version: 'rActive'},
      {version: 'rActive', valuesFrom: 'drafts', title: 'Draft title'},
    ],
    [
      {documentId: 'versions.rActive.article-2'},
      {version: 'rActive', valuesFrom: 'published', revision: 'rev-article-2'},
    ],
  ])('says whose values %o shows', async (input, expected) => {
    const {runtime} = createToolTestRuntime()

    expect(await callTool(createGetDocumentTool, runtime, input)).toMatchObject(expected)
  })

  test('falls back to the draft when the selected version has nothing to show', async () => {
    const {runtime} = createToolTestRuntime({
      documents: [createTestDocument('drafts.new', 'article', {title: 'New'})],
      perspective: {bundle: 'published'},
    })

    expect(await callTool(createGetDocumentTool, runtime, {documentId: 'new'})).toMatchObject({
      version: 'drafts',
      title: 'New',
    })
  })

  test.each([{documentId: 'missing'}, {documentId: 'article-1', version: 'rUnknown'}])(
    'does not find %o',
    async (input) => {
      const {runtime} = createToolTestRuntime()

      expect(await callTool(createGetDocumentTool, runtime, input)).toMatchObject({
        isError: true,
        code: 'NOT_FOUND',
      })
    },
  )

  test('returns a document whose preview or locations fail', async () => {
    const {runtime} = createToolTestRuntime({
      tools: [
        createPresentationTool({
          previewUrl: '/',
          resolve: {
            locations: () => {
              throw new Error('Cannot resolve')
            },
          },
        }),
      ],
    })

    expect(await callTool(createGetDocumentTool, runtime, {documentId: 'broken-1'})).toMatchObject({
      title: null,
      previewError: {code: 'PREVIEW_FAILED'},
      locations: [],
      fields: {name: 'Broken'},
    })
  })

  test('uses the locations of a resolver that returns an observable', async () => {
    const {runtime} = createToolTestRuntime({
      tools: [
        createPresentationTool({
          previewUrl: '/',
          resolve: {locations: ({id}) => of({locations: [{title: 'Page', href: `/${id}`}]})},
        }),
      ],
    })

    expect(await callTool(createGetDocumentTool, runtime, {documentId: 'article-1'})).toMatchObject(
      {locations: [{title: 'Page', href: '/article-1'}]},
    )
  })

  test('names long fields, and returns them in pages', async () => {
    const body = `${'a'.repeat(1800)}😀${'b'.repeat(500)}`
    const {runtime} = createToolTestRuntime({
      documents: [createTestDocument('drafts.long', 'article', {body, title: 'Long story'})],
      validation: Array.from({length: 40}, () =>
        createValidationMarker(['body'], 'Too long '.repeat(30)),
      ),
    })

    const overview = await callTool(createGetDocumentTool, runtime, {documentId: 'long'})
    expect(JSON.stringify(overview).length).toBeLessThanOrEqual(1500)
    expect(overview).toMatchObject({
      fields: {title: 'Long story'},
      notShown: ['body'],
      validationTotal: 40,
    })

    const first = await callTool(createGetDocumentTool, runtime, {documentId: 'long', path: 'body'})
    expect(JSON.stringify(first).length).toBeLessThanOrEqual(1500)
    expect(first).toMatchObject({path: 'body', length: body.length, nextOffset: expect.any(Number)})

    const all = await callTool(createGetDocumentTool, runtime, {
      documentId: 'long',
      path: 'body',
      maxLength: 5000,
    })
    expect(all).toMatchObject({value: body})
  })

  test('returns the value at a path', async () => {
    const {runtime} = createToolTestRuntime()

    expect(
      await callTool(createGetDocumentTool, runtime, {
        documentId: 'article-1',
        path: 'content[_key=="a"].heading',
      }),
    ).toMatchObject({revision: 'rev-drafts.article-1', value: 'Hello'})
    expect(
      await callTool(createGetDocumentTool, runtime, {documentId: 'article-1', path: 'body'}),
    ).toMatchObject({value: null, note: expect.any(String)})
  })

  test('does not read a preview secret, also with a path', async () => {
    const {runtime} = createToolTestRuntime({
      documents: [createTestDocument('secret-1', 'sanity.previewUrlSecret', {secret: 'hush'})],
    })

    expect(
      await callTool(createGetDocumentTool, runtime, {documentId: 'secret-1', path: 'secret'}),
    ).toMatchObject({isError: true, code: 'INVALID_INPUT'})
  })
})
