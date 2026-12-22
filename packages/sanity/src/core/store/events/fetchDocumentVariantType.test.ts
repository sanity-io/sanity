import {EMPTY, firstValueFrom, Subject} from 'rxjs'
import {describe, expect, it} from 'vitest'

import {type RawDocumentSystem} from '../../releases/util/resolveVersionSystem'
import {collectEmissions} from './__fixtures__/collect.fixture'
import {createMockClient} from './__fixtures__/mockClient'
import {
  fetchDocumentVariantType,
  getDocumentVariantTypeFromSystem,
} from './fetchDocumentVariantType'

const VARIANT_ID = 'versions.scope-alpha.doc-1'
const VARIANT_SYSTEM = {
  group: {_ref: 'doc-1', _weak: true},
  variants: [{_ref: '_.variants.alpha', _key: 'alpha'}],
} satisfies RawDocumentSystem

describe('getDocumentVariantTypeFromSystem', () => {
  it.each<{
    name: string
    documentId: string
    system: RawDocumentSystem | undefined
    expected: string
  }>([
    {name: 'published document', documentId: 'doc-1', system: undefined, expected: 'published'},
    {name: 'draft document', documentId: 'drafts.doc-1', system: undefined, expected: 'draft'},
    {
      name: 'release version',
      documentId: 'versions.rRelease.doc-1',
      system: undefined,
      expected: 'version',
    },
    {
      name: 'published variant',
      documentId: VARIANT_ID,
      system: VARIANT_SYSTEM,
      expected: 'published',
    },
    {
      name: 'draft variant',
      documentId: VARIANT_ID,
      system: {...VARIANT_SYSTEM, bundleId: 'drafts'},
      expected: 'draft',
    },
    {
      name: 'release variant',
      documentId: VARIANT_ID,
      system: {
        ...VARIANT_SYSTEM,
        bundleId: 'rRelease',
        release: {_ref: '_.releases.rRelease', _weak: true},
      },
      expected: 'version',
    },
  ])('$name is $expected', ({documentId, system, expected}) => {
    expect(getDocumentVariantTypeFromSystem(documentId, {_system: system})).toBe(expected)
  })
})

describe('fetchDocumentVariantType', () => {
  it('reads draft and published ids without requesting the document', async () => {
    const {client, promiseRequests} = createMockClient()

    await expect(
      firstValueFrom(
        fetchDocumentVariantType({client, documentId: 'drafts.doc-1', createdDocument$: EMPTY}),
      ),
    ).resolves.toBe('draft')
    expect(promiseRequests).toHaveLength(0)
  })

  it('reads the _system of the last revision of a version id from the History API', async () => {
    const {client, promiseRequests} = createMockClient({
      respondPromise: () => ({documents: [{_id: VARIANT_ID, _system: VARIANT_SYSTEM}]}),
    })

    await expect(
      firstValueFrom(
        fetchDocumentVariantType({client, documentId: VARIANT_ID, createdDocument$: EMPTY}),
      ),
    ).resolves.toBe('published')
    expect(promiseRequests).toEqual([
      expect.objectContaining({
        url: `/data/history/test-dataset/documents/${VARIANT_ID}?lastRevision=true`,
      }),
    ])
  })

  it('resolves a deleted variant from its last revision', async () => {
    // The History API serves the last revision of a deleted document like any other.
    const {client} = createMockClient({
      respondPromise: () => ({
        documents: [{_id: VARIANT_ID, _system: {...VARIANT_SYSTEM, bundleId: 'drafts'}}],
      }),
    })

    await expect(
      firstValueFrom(
        fetchDocumentVariantType({client, documentId: VARIANT_ID, createdDocument$: EMPTY}),
      ),
    ).resolves.toBe('draft')
  })

  it('falls back to the type the id names when the document has no history', async () => {
    const {client} = createMockClient()

    await expect(
      firstValueFrom(
        fetchDocumentVariantType({client, documentId: VARIANT_ID, createdDocument$: EMPTY}),
      ),
    ).resolves.toBe('version')
  })

  it('reads the type from the document once it is created', () => {
    const {client} = createMockClient({respondPromise: () => new Promise(() => {})})
    const createdDocument$ = new Subject<{_system: RawDocumentSystem}>()
    const {values, subscription} = collectEmissions(
      fetchDocumentVariantType({client, documentId: VARIANT_ID, createdDocument$}),
    )

    createdDocument$.next({_system: {...VARIANT_SYSTEM, bundleId: 'drafts'}})
    createdDocument$.next({_system: {...VARIANT_SYSTEM, bundleId: 'drafts'}})
    subscription.unsubscribe()

    expect(values).toEqual(['draft'])
  })
})
