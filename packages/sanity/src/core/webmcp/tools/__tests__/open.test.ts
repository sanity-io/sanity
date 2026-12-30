import {beforeEach, describe, expect, test, vi} from 'vitest'

import {activeASAPRelease} from '../../../releases/__fixtures__/release.fixture'
import {createOpenTool} from '../open'
import {
  callTool,
  createOpenDocument,
  createPresentationTool,
  createToolTestRuntime,
} from './createToolTestRuntime'

const presentationTool = createPresentationTool({
  previewUrl: '/',
  resolve: {locations: {article: {locations: [{title: 'Page', href: '/news/one'}]}}},
})

const setup = (options: Parameters<typeof createToolTestRuntime>[0] = {}) => {
  const studio = createToolTestRuntime(options)
  const open = async (input: Record<string, unknown>) => {
    const result = callTool(createOpenTool, studio.runtime, input)
    await vi.runAllTimersAsync()
    return result
  }
  return {...studio, open}
}

describe('studio_open', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    return () => vi.useRealTimers()
  })

  test('opens a document and reports that it is visible', async () => {
    const {open, runtime, router} = setup()
    vi.mocked(router.navigateUrl).mockImplementation(() => {
      runtime.openDocuments.register(createOpenDocument())
    })

    expect(await open({documentId: 'article-1'})).toEqual({
      documentId: 'article-1',
      type: 'article',
      version: 'drafts',
      isVisible: true,
    })
    expect(router.resolveIntentLink).toHaveBeenCalledWith(
      'edit',
      {id: 'article-1', type: 'article'},
      [],
    )
    expect(router.navigateUrl).toHaveBeenCalledWith({path: '/intent/edit'})
  })

  test('says so when the document does not show', async () => {
    const {open} = setup()

    expect(await open({documentId: 'article-1'})).toMatchObject({
      isVisible: false,
      note: expect.any(String),
    })
  })

  test.each([
    [{documentId: 'article-1', version: 'rASAP'}],
    [{documentId: 'versions.rASAP.article-1'}],
  ])('selects the version of %o', async (input) => {
    const {open, router} = setup()

    expect(await open(input)).toMatchObject({version: 'rASAP'})
    expect(router.resolveIntentLink).toHaveBeenCalledWith(
      'edit',
      {id: 'article-1', type: 'article'},
      [
        ['perspective', 'rASAP'],
        ['excludedPerspectives', ''],
      ],
    )
  })

  test('opens a scheduled draft in its pane instead of selecting it', async () => {
    const {open, router} = setup({
      releases: [
        {...activeASAPRelease, metadata: {...activeASAPRelease.metadata, cardinality: 'one'}},
      ],
    })
    await open({documentId: 'article-1', version: 'rASAP'})

    expect(router.resolveIntentLink).toHaveBeenCalledWith(
      'edit',
      {id: 'article-1', type: 'article', scheduledDraft: 'rASAP'},
      [
        ['perspective', ''],
        ['excludedPerspectives', ''],
      ],
    )
  })

  test('points at array items by key', async () => {
    const {open, router} = setup()

    expect(await open({documentId: 'article-1', path: 'content[0].heading'})).toMatchObject({
      path: 'content[_key=="a"].heading',
    })
    expect(router.resolveIntentLink).toHaveBeenCalledWith(
      'edit',
      expect.objectContaining({path: 'content[_key=="a"].heading'}),
      [],
    )
  })

  test('opens the page a document appears on', async () => {
    const {open, router} = setup({tools: [presentationTool]})

    expect(await open({documentId: 'article-1', preview: true})).toMatchObject({
      previewPath: '/news/one',
    })
    expect(router.resolveIntentLink).toHaveBeenCalledWith(
      'edit',
      expect.objectContaining({
        mode: 'presentation',
        presentation: 'presentation',
        preview: '/news/one',
      }),
      [],
    )
  })

  test('leaves the preview', async () => {
    const {open, router} = setup({tools: [presentationTool]})
    await open({documentId: 'article-1', preview: false})

    expect(router.resolveIntentLink).toHaveBeenCalledWith(
      'edit',
      expect.objectContaining({mode: 'structure'}),
      [],
    )
  })

  test('switches to a version without a document', async () => {
    const {open, router} = setup()

    expect(await open({version: 'rASAP'})).toEqual({version: 'rASAP', isSelected: false})
    expect(router.navigate).toHaveBeenCalledWith({
      stickyParams: {perspective: 'rASAP', excludedPerspectives: ''},
    })
  })

  test.each([
    [{}, 'INVALID_INPUT'],
    [{path: 'title'}, 'INVALID_INPUT'],
    [{documentId: 'article-1', path: 'nope'}, 'INVALID_INPUT'],
    [{documentId: 'article-1', path: 'content[7]'}, 'INVALID_INPUT'],
    [{documentId: 'missing'}, 'NOT_FOUND'],
    [{version: 'rUnknown'}, 'NOT_FOUND'],
    [{documentId: 'article-1', preview: true}, 'NOT_FOUND'],
  ])('rejects %o without moving the user', async (input, code) => {
    const {open, router} = setup()

    expect(await open(input)).toMatchObject({isError: true, code})
    expect(router.navigateUrl).not.toHaveBeenCalled()
    expect(router.navigate).not.toHaveBeenCalled()
  })
})
