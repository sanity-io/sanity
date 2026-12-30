import {describe, expect, test} from 'vitest'

import {activeASAPRelease} from '../../../releases/__fixtures__/release.fixture'
import {createGetContextTool} from '../getContext'
import {
  callTool,
  createOpenDocument,
  createPresentationTool,
  createToolTestRuntime,
} from './createToolTestRuntime'

describe('studio_get_context', () => {
  test('returns the workspace, the user and nothing selected', async () => {
    const {runtime} = createToolTestRuntime()

    expect(await callTool(createGetContextTool, runtime)).toEqual({
      workspace: {
        name: 'default',
        title: 'Test Studio',
        basePath: '/test',
        projectId: 'project',
        dataset: 'dataset',
      },
      user: {id: 'user-1', name: 'Ada', roles: ['editor']},
      perspective: 'drafts',
      release: null,
      variant: null,
      tool: {name: 'structure', title: 'Structure'},
      previewPath: null,
      openDocuments: [],
      releases: {
        total: 2,
        items: [
          {id: 'rASAP', title: 'active asap Release'},
          {id: 'rActive', title: 'active Release'},
        ],
      },
    })
  })

  test('returns the selected release and variant', async () => {
    const {runtime} = createToolTestRuntime({
      perspective: {
        bundle: 'rASAP',
        selectedReleaseId: 'rASAP',
        selectedPerspective: activeASAPRelease,
        selectedVariantNames: ['loyal'],
      },
    })

    expect(await callTool(createGetContextTool, runtime)).toMatchObject({
      perspective: 'rASAP',
      release: {id: 'rASAP', title: 'active asap Release', state: 'active'},
      variant: {name: 'loyal', title: 'loyal'},
    })
  })

  test('returns open documents with the field focused last', async () => {
    const {runtime} = createToolTestRuntime()
    runtime.openDocuments.register(createOpenDocument({getFocusPath: () => 'seo.metaTitle'}))

    expect(await callTool(createGetContextTool, runtime)).toMatchObject({
      openDocuments: [
        {
          documentId: 'article-1',
          type: 'article',
          version: 'drafts',
          focusedPath: 'seo.metaTitle',
        },
      ],
    })
  })

  test('returns the preview page without its secret', async () => {
    const {runtime} = createToolTestRuntime({
      tools: [createPresentationTool({previewUrl: '/'})],
      routerState: {
        tool: 'presentation',
        _searchParams: [['preview', '/news/one?sanity-preview-secret=hidden&page=2']],
      },
    })

    expect(await callTool(createGetContextTool, runtime)).toMatchObject({
      tool: {name: 'presentation'},
      previewPath: '/news/one?page=2',
    })
  })

  test('pages through many releases within the default length', async () => {
    const releases = Array.from({length: 60}, (_, index) => ({
      ...activeASAPRelease,
      _id: `_.releases.r${index}`,
      metadata: {...activeASAPRelease.metadata, title: `Release number ${index}`},
    }))
    const {runtime} = createToolTestRuntime({releases})

    const first = await callTool(createGetContextTool, runtime)
    expect(JSON.stringify(first).length).toBeLessThanOrEqual(1500)
    expect(first).toMatchObject({releases: {total: 60, nextOffset: expect.any(Number)}})

    const last = await callTool(createGetContextTool, runtime, {offset: 59})
    expect(last).toMatchObject({releases: {items: [{id: 'r59'}]}})
    expect(last).not.toHaveProperty('releases.nextOffset')
  })
})
