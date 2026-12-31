import {type SanityClient} from '@sanity/client'
import {of} from 'rxjs'
import {beforeEach, describe, expect, it, vi} from 'vitest'

import {getFallbackLocaleSource} from '../../i18n/fallback'
import {type DocumentPreviewStore} from '../../preview/documentPreviewStore'
import {createSchema} from '../../schema/createSchema'
import {type HistoryStore} from '../history/createHistoryStore'
import {editOperations} from './document-pair/editOperations'
import {type OperationsAPI} from './document-pair/operations/types'
import {createDocumentStore} from './document-store'
import {type DocumentPairTarget} from './types'

vi.mock('./document-pair/editOperations', () => ({editOperations: vi.fn()}))

const mockEditOperations = vi.mocked(editOperations)

const schema = createSchema({
  name: 'default',
  types: [{name: 'movie', type: 'document', fields: [{name: 'title', type: 'string'}]}],
})

let testId = 0

function createOperationsAPIStub(): OperationsAPI {
  const operation = {disabled: false as const, execute: vi.fn(), executeAsync: vi.fn()}

  return {
    commit: operation,
    delete: operation,
    del: operation,
    publish: operation,
    patch: operation,
    discardChanges: operation,
    unpublish: operation,
    duplicate: operation,
    restore: operation,
  }
}

function setup() {
  // Unique project per test avoids the memoize caches keyed on client config.
  const config = {projectId: `project-${testId++}`, dataset: 'dataset'}
  const client = {config: () => config} as unknown as SanityClient

  const store = createDocumentStore({
    getClient: () => client,
    documentPreviewStore: {
      observeDocumentPairAvailability: vi.fn(),
    } as unknown as DocumentPreviewStore,
    historyStore: {} as unknown as HistoryStore,
    initialValueTemplates: [],
    schema,
    i18n: getFallbackLocaleSource(),
  })

  return {store}
}

function collectFirst(
  store: ReturnType<typeof setup>['store'],
  target: string | DocumentPairTarget | undefined,
): OperationsAPI {
  const values: OperationsAPI[] = []
  const subscription = store.pair
    .editOperations('incoming-id', 'movie', target)
    .subscribe((value) => values.push(value))
  subscription.unsubscribe()
  return values[0]
}

describe('documentStore.pair.editOperations target handling', () => {
  beforeEach(() => {
    mockEditOperations.mockReset()
  })

  it('emits guarded (NOT_READY) operations for an unresolved target without checking out a pair', () => {
    const {store} = setup()

    const operations = collectFirst(store, {kind: 'unresolved'})

    expect(operations.patch.disabled).toBe('NOT_READY')
    expect(() => (operations.patch.execute as () => void)()).toThrow(/before it was ready/)
    expect(mockEditOperations).not.toHaveBeenCalled()
  })

  it('emits TARGET_NOT_FOUND operations for a missing target without checking out a pair', () => {
    const {store} = setup()

    const operations = collectFirst(store, {kind: 'target-missing', variantId: '_.variants.alpha'})

    expect(operations.patch.disabled).toBe('TARGET_NOT_FOUND')
    expect(operations.publish.disabled).toBe('TARGET_NOT_FOUND')
    expect(() => (operations.publish.execute as () => void)()).toThrow(
      /does not contain this document/,
    )
    expect(mockEditOperations).not.toHaveBeenCalled()
  })

  it('prepares the version pair id from a variant target scope and forwards the target', () => {
    const {store} = setup()
    mockEditOperations.mockReturnValue(of(createOperationsAPIStub()))

    const target: DocumentPairTarget = {
      kind: 'variant',
      scopeId: 'varscope',
      variantId: '_.variants.alpha',
    }
    collectFirst(store, target)

    expect(mockEditOperations).toHaveBeenCalledWith(
      expect.anything(),
      {
        publishedId: 'incoming-id',
        draftId: 'drafts.incoming-id',
        versionId: 'versions.varscope.incoming-id',
      },
      'movie',
      target,
    )
  })

  it('checks out the pair for a creatable variant target (allowCreate) and forwards the target', () => {
    const {store} = setup()
    mockEditOperations.mockReturnValue(of(createOperationsAPIStub()))

    const target: DocumentPairTarget = {
      kind: 'variant',
      scopeId: 'varscope',
      variantId: '_.variants.alpha',
      allowCreate: true,
    }
    collectFirst(store, target)

    // Not a guarded kind: the pair is checked out at the advertised id, and the target reaches
    // the operations layer so the missing-version guard can honor `allowCreate`.
    expect(mockEditOperations).toHaveBeenCalledWith(
      expect.anything(),
      {
        publishedId: 'incoming-id',
        draftId: 'drafts.incoming-id',
        versionId: 'versions.varscope.incoming-id',
      },
      'movie',
      target,
    )
  })

  it('keeps supporting a bare version name string', () => {
    const {store} = setup()
    mockEditOperations.mockReturnValue(of(createOperationsAPIStub()))

    collectFirst(store, 'release')

    expect(mockEditOperations).toHaveBeenCalledWith(
      expect.anything(),
      {
        publishedId: 'incoming-id',
        draftId: 'drafts.incoming-id',
        versionId: 'versions.release.incoming-id',
      },
      'movie',
      {kind: 'version', scopeId: 'release'},
    )
  })

  it('keeps the base pair when no target is provided', () => {
    const {store} = setup()
    mockEditOperations.mockReturnValue(of(createOperationsAPIStub()))

    collectFirst(store, undefined)

    expect(mockEditOperations).toHaveBeenCalledWith(
      expect.anything(),
      {publishedId: 'incoming-id', draftId: 'drafts.incoming-id'},
      'movie',
      undefined,
    )
  })
})
