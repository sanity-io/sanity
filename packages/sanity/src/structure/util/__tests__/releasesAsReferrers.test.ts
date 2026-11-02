import {evaluate, parse} from 'groq-js'
import {EMPTY, filter, firstValueFrom, from, NEVER, of} from 'rxjs'
import {describe, expect, it, vi} from 'vitest'

import {referringDocuments} from '../../components/confirmDeleteDialog/useReferringDocuments'
import {getIncomingReferences} from '../../components/incomingReferencesDecoration/getIncomingReferences'

const dataset = [
  {_id: 'product-1', _type: 'product'},
  {_id: 'article-1', _type: 'article', product: {_type: 'reference', _ref: 'product-1'}},
  {
    _id: '_.releases.rWeak',
    _type: 'system.release',
    metadata: {product: {_type: 'reference', _ref: 'product-1', _weak: true}},
  },
  {
    _id: '_.releases.rStrong',
    _type: 'system.release',
    metadata: {details: {product: {_type: 'reference', _ref: 'product-1'}}},
  },
]

async function run(
  query: string,
  params: Record<string, unknown> = {},
  docs: Record<string, unknown>[] = dataset,
): Promise<unknown> {
  return (await evaluate(parse(query, {params}), {dataset: docs, params})).get()
}

function incomingReferencesFilter(type?: string) {
  const observeDocumentIdSet = vi.fn((_filter: string) => NEVER)
  getIncomingReferences({
    documentId: 'product-1',
    documentPreviewStore: {observeDocumentIdSet} as never,
    getClient: vi.fn(),
    type,
  }).subscribe()
  return observeDocumentIdSet.mock.calls[0][0]
}

async function resolveReferringDocuments(docs: Record<string, unknown>[], crossDatasetCount = 0) {
  const listenQuery = vi.fn((query: {fetch: string}, params: Record<string, unknown>) =>
    from(run(query.fetch, params, docs)),
  )
  const request = vi.fn(({url}: {url: string}) => {
    if (url.includes('/data/references/')) {
      return of({
        totalCount: crossDatasetCount,
        references:
          crossDatasetCount > 0 ? [{projectId: 'other', datasetName: 'prod', documentId: 'x'}] : [],
      })
    }
    return of({omitted: []})
  })
  return firstValueFrom(
    referringDocuments({
      documentId: 'product-1',
      versionedClient: {
        config: () => ({dataset: 'test'}),
        observable: {request},
        getDataUrl: () => '/doc',
      } as never,
      documentStore: {listenQuery} as never,
    }).pipe(filter((state) => !state.isLoading)),
  )
}

describe('releases that point at a document', () => {
  it('are listed when the document is deleted, weak or strong', async () => {
    const listenQuery = vi.fn((_query: {fetch: string}, _params: Record<string, unknown>) =>
      of({totalCount: 0, references: []}),
    )
    await firstValueFrom(
      referringDocuments({
        documentId: 'product-1',
        versionedClient: {observable: {request: () => EMPTY}, getDataUrl: () => ''} as never,
        documentStore: {listenQuery} as never,
      }),
    )

    const [query, params] = listenQuery.mock.calls[0]
    // A reference can turn strong while the dialog is open.
    expect(listenQuery.mock.lastCall).toContainEqual(
      expect.objectContaining({transitions: ['appear', 'disappear', 'update']}),
    )
    expect(await run(query.fetch, params)).toMatchObject({
      references: [{_id: 'article-1'}, {_id: '_.releases.rWeak'}, {_id: '_.releases.rStrong'}],
    })
  })

  it('marks referring documents as weak-only when every reference to the document is weak', async () => {
    const weakOnly = [
      {_id: 'product-1', _type: 'product'},
      {
        _id: '_.releases.rWeak',
        _type: 'system.release',
        metadata: {product: {_type: 'reference', _ref: 'product-1', _weak: true}},
      },
    ]
    const result = await resolveReferringDocuments(weakOnly)
    expect(result.onlyWeakReferences).toBe(true)
    expect(result.internalReferences?.references).toEqual([
      {_id: '_.releases.rWeak', _type: 'system.release'},
    ])
  })

  it('marks referring documents as not weak-only when any strong or cross-dataset reference exists', async () => {
    const strongOnly = [
      {_id: 'product-1', _type: 'product'},
      {_id: 'article-1', _type: 'article', product: {_type: 'reference', _ref: 'product-1'}},
    ]
    expect((await resolveReferringDocuments(strongOnly)).onlyWeakReferences).toBe(false)
    expect((await resolveReferringDocuments(dataset)).onlyWeakReferences).toBe(false)

    const weakWithCrossDataset = [
      {_id: 'product-1', _type: 'product'},
      {
        _id: '_.releases.rWeak',
        _type: 'system.release',
        metadata: {product: {_type: 'reference', _ref: 'product-1', _weak: true}},
      },
    ]
    expect((await resolveReferringDocuments(weakWithCrossDataset, 1)).onlyWeakReferences).toBe(
      false,
    )

    const listenQuery = vi.fn(() =>
      of({totalCount: 1, references: [{_id: 'hidden-1', _type: 'article'}]}),
    )
    const hiddenResult = await firstValueFrom(
      referringDocuments({
        documentId: 'product-1',
        versionedClient: {
          config: () => ({dataset: 'test'}),
          observable: {request: () => of({omitted: [], totalCount: 0, references: []})},
          getDataUrl: () => '/doc',
        } as never,
        documentStore: {listenQuery} as never,
      }).pipe(filter((state) => !state.isLoading)),
    )
    expect(hiddenResult.onlyWeakReferences).toBe(false)
  })

  it('are left out of the incoming references', async () => {
    expect(await run(`*[${incomingReferencesFilter()}]._id`)).toEqual(['article-1'])
  })

  it('are in the incoming references when the release type is asked for', async () => {
    expect(await run(`*[${incomingReferencesFilter('system.release')}]._id`)).toEqual([
      '_.releases.rWeak',
      '_.releases.rStrong',
    ])
  })
})
