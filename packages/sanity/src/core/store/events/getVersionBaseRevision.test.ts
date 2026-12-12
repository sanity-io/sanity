import {type SanityDocument} from '@sanity/types'
import {firstValueFrom, of, toArray} from 'rxjs'
import {beforeEach, describe, expect, it} from 'vitest'

import {VERSION_ID} from './__fixtures__/events.fixture'
import {createMockClient} from './__fixtures__/mockClient'
import {clearDocumentRevisionCache} from './getDocumentAtRevision'
import {getVersionBaseRevision, readVersionBase} from './getVersionBaseRevision'
import {type EventsStoreRevision} from './types'

const baseDocument: SanityDocument = {
  _id: 'doc-1',
  _type: 'author',
  _rev: 'base-rev',
  _createdAt: '2024-01-01T00:00:00Z',
  _updatedAt: '2024-01-01T00:00:00Z',
  name: 'published',
}

function creationRevision(document: Partial<SanityDocument> = {}): EventsStoreRevision {
  return {
    revisionId: 'tx-create',
    loading: false,
    document: {...baseDocument, _id: VERSION_ID, _rev: 'tx-create', name: 'version', ...document},
  }
}

const withBase = {_system: {base: {id: 'doc-1', rev: 'base-rev'}}} as Partial<SanityDocument>

describe('readVersionBase', () => {
  it('reads the base id and revision', () => {
    expect(readVersionBase(creationRevision(withBase).document)).toEqual({
      id: 'doc-1',
      rev: 'base-rev',
    })
  })

  it('is null when the base is missing or incomplete', () => {
    expect(readVersionBase(creationRevision().document)).toBeNull()
    expect(
      readVersionBase(
        creationRevision({_system: {base: {id: 'doc-1'}}} as Partial<SanityDocument>).document,
      ),
    ).toBeNull()
    expect(readVersionBase(null)).toBeNull()
  })
})

describe('getVersionBaseRevision', () => {
  beforeEach(() => {
    clearDocumentRevisionCache()
  })

  it('fetches the base revision on the base document and tags it with that id', async () => {
    const {client, requests} = createMockClient({respond: () => ({documents: [baseDocument]})})

    const emissions = await firstValueFrom(
      getVersionBaseRevision({client, creationRevision$: of(creationRevision(withBase))}).pipe(
        toArray(),
      ),
    )

    expect(requests.map((request) => request.url)).toEqual([
      '/data/history/test-dataset/documents/doc-1?revision=base-rev',
    ])
    expect(emissions.at(-1)).toEqual({
      loading: false,
      document: baseDocument,
      revisionId: 'base-rev',
      documentId: 'doc-1',
    })
  })

  it('reports the base as loading, without a document, while it is fetched', async () => {
    const {client} = createMockClient({respond: () => ({documents: [baseDocument]})})

    const [firstEmission] = await firstValueFrom(
      getVersionBaseRevision({client, creationRevision$: of(creationRevision(withBase))}).pipe(
        toArray(),
      ),
    )

    expect(firstEmission).toEqual({
      loading: true,
      document: null,
      revisionId: 'base-rev',
      documentId: 'doc-1',
    })
  })

  it('passes the creation revision through without a request when there is no base', async () => {
    const {client, requests} = createMockClient()
    const creation = creationRevision()

    const emissions = await firstValueFrom(
      getVersionBaseRevision({client, creationRevision$: of(creation)}).pipe(toArray()),
    )

    expect(requests).toEqual([])
    expect(emissions).toEqual([creation])
  })

  it('falls back to the creation revision when the base revision is gone', async () => {
    const {client} = createMockClient({respond: () => ({documents: []})})
    const creation = creationRevision(withBase)

    const emissions = await firstValueFrom(
      getVersionBaseRevision({client, creationRevision$: of(creation)}).pipe(toArray()),
    )

    expect(emissions.at(-1)).toEqual(creation)
  })
})
