import {type SanityDocument} from '@sanity/types'
import {createDocumentValidationStamp} from '@sanity/validation/_internal'
import {renderHook, waitFor} from '@testing-library/react'
import {concat, NEVER, of} from 'rxjs'
import {beforeEach, describe, expect, it, vi} from 'vitest'

import {createTestProvider} from '../../../../../../test/testUtils/TestProvider'
import {type BetaFeatures} from '../../../../config/types'
import {activeASAPRelease} from '../../../__fixtures__/release.fixture'
import {getReleaseIdFromReleaseDocumentId} from '../../../util/getReleaseIdFromReleaseDocumentId'
import {resetBundleDocumentsCacheForTests} from '../useBundleDocuments'
import {useReleaseDocuments} from '../useReleaseDocuments'

const releaseId = getReleaseIdFromReleaseDocumentId(activeASAPRelease._id)

/** The Studio finds nothing wrong with this document, and the server found two errors. */
const document: SanityDocument = {
  _id: `versions.${releaseId}.article-1`,
  _type: 'article',
  _rev: 'rev-1',
  _createdAt: '2026-12-21T00:00:00Z',
  _updatedAt: '2026-12-21T00:00:00Z',
  _stamp: createDocumentValidationStamp(`versions.${releaseId}.article-1`, {
    rev: 'rev-1',
    status: 'invalid',
    errors: 2,
    warnings: 0,
    pending: 0,
    skipped: 0,
    checkedAt: '2026-12-21T00:00:00Z',
  }),
}

const mocks = vi.hoisted(() => ({
  validateDocumentWithReferences: vi.fn(),
  documentPreviewStore: {
    observeDocumentIdSet: vi.fn(),
    observeDocument: vi.fn(),
    observeDocumentPairAvailability: vi.fn(),
  },
  releasesStore: {state$: undefined as unknown},
}))

vi.mock('../../../../validation', async (importOriginal) => ({
  ...(await importOriginal()),
  validateDocumentWithReferences: mocks.validateDocumentWithReferences,
}))
vi.mock('../../../../store/datastores', () => ({
  useDocumentPreviewStore: () => mocks.documentPreviewStore,
}))
vi.mock('../../../store/useReleasesStore', () => ({useReleasesStore: () => mocks.releasesStore}))

async function renderReleaseDocuments(beta?: BetaFeatures) {
  const wrapper = await createTestProvider({config: {beta}})
  const {result} = renderHook(() => useReleaseDocuments(releaseId), {wrapper})
  await waitFor(() => expect(result.current.results).toHaveLength(1))
  return result.current.results[0].validation
}

const serverValidation = {enabled: true, types: ['article'], createWorker: () => ({}) as Worker}

describe('useReleaseDocuments', () => {
  beforeEach(() => {
    resetBundleDocumentsCacheForTests()
    mocks.validateDocumentWithReferences
      .mockReset()
      .mockReturnValue(of({isValidating: false, validation: [], revision: 'rev-1'}))
    mocks.documentPreviewStore.observeDocumentIdSet.mockReturnValue(
      // Stays open like the real listener, because a completed result leaves the cache
      concat(of({status: 'connected', documentIds: [document._id]}), NEVER),
    )
    mocks.documentPreviewStore.observeDocument.mockReturnValue(of(document))
    mocks.documentPreviewStore.observeDocumentPairAvailability.mockReturnValue(
      of({published: {available: true}, draft: {available: true}}),
    )
    mocks.releasesStore.state$ = of({
      releases: new Map([[activeASAPRelease._id, activeASAPRelease]]),
    })
  })

  it('validates in the Studio and ignores `_stamp` by default', async () => {
    await expect(renderReleaseDocuments()).resolves.toMatchObject({hasError: false, validation: []})
    expect(mocks.validateDocumentWithReferences).toHaveBeenCalled()
  })

  it('validates types the server does not validate in the Studio', async () => {
    const beta = {serverValidation: {...serverValidation, types: ['other']}}
    await expect(renderReleaseDocuments(beta)).resolves.toMatchObject({hasError: false})
    expect(mocks.validateDocumentWithReferences).toHaveBeenCalled()
  })

  it('takes the status from `_stamp` for the types the server validates', async () => {
    const validation = await renderReleaseDocuments({serverValidation})

    expect(validation).toMatchObject({hasError: true, isValidating: false, revision: 'rev-1'})
    expect(validation.validation).toHaveLength(2)
    expect(mocks.validateDocumentWithReferences).not.toHaveBeenCalled()
  })

  it('does not share its result with a workspace that does not use server validation', async () => {
    await expect(renderReleaseDocuments({serverValidation})).resolves.toMatchObject({
      hasError: true,
    })
    await expect(renderReleaseDocuments()).resolves.toMatchObject({hasError: false})
  })

  it('does not share its result between type lists that read the same when joined', async () => {
    const withTypes = (types: string[]) => ({serverValidation: {...serverValidation, types}})
    await expect(renderReleaseDocuments(withTypes(['article', 'post']))).resolves.toMatchObject({
      hasError: true,
    })
    await expect(renderReleaseDocuments(withTypes(['article-post']))).resolves.toMatchObject({
      hasError: false,
    })
  })
})
