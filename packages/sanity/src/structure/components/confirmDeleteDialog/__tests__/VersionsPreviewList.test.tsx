import {render, screen} from '@testing-library/react'
import {of} from 'rxjs'
import {beforeEach, describe, expect, it, type Mock, vi} from 'vitest'

import {createTestProvider} from '../../../../../test/testUtils/TestProvider'
import {type getPreviewStateObservable} from '../../../../core/preview/utils/getPreviewStateObservable'
import {useDocumentVersions} from '../../../../core/releases/hooks/useDocumentVersions'
import {type VersionInfoDocumentStub} from '../../../../core/releases/store/types'
import {variantAlphaAudience} from '../../../../core/variants/__fixtures__/variants.fixture'
import {useAllVariants} from '../../../../core/variants/store/useAllVariants'
import {VersionsPreviewList} from '../VersionsPreviewList'

vi.mock('../../../../core/releases/hooks/useDocumentVersions', async (importOriginal) => ({
  ...(await importOriginal()),
  useDocumentVersions: vi.fn(),
}))

vi.mock('../../../../core/releases/store/useActiveReleases', () => ({
  useActiveReleases: vi.fn(() => ({
    data: [],
    byId: new Map(),
    error: undefined,
    loading: false,
    dispatch: vi.fn(),
  })),
}))

vi.mock('../../../../core/variants/store/useAllVariants', () => ({
  useAllVariants: vi.fn(),
}))

vi.mock('../../../../core/store/agent/useAgentBundles', () => ({
  useAgentBundles: vi.fn(() => ({bundles: [], loading: false})),
}))

// The preview store needs data from the API: preview each version as the perspective and variant
// it is read through, so the test can tell which document each row shows
vi.mock('../../../../core/preview/utils/getPreviewStateObservable', () => ({
  getPreviewStateObservable: vi.fn<typeof getPreviewStateObservable>(
    (_store, _schemaType, documentId, perspective, _viewOptions, variant) =>
      of({
        isLoading: false,
        snapshot: {title: `${documentId} in ${perspective?.join(',')} of ${variant ?? 'Default'}`},
        original: null,
      }),
  ),
}))

const mockUseDocumentVersions = useDocumentVersions as Mock<typeof useDocumentVersions>
const mockUseAllVariants = useAllVariants as Mock<typeof useAllVariants>

const GROUP_ID = 'author-1'

function createVersion({
  id,
  bundleId,
  variantRef,
}: {
  id: string
  bundleId?: string | null
  variantRef?: string
}): VersionInfoDocumentStub {
  return {
    _id: id,
    _type: 'author',
    _rev: `${id}-rev`,
    _createdAt: '2026-01-01T00:00:00.000Z',
    _updatedAt: '2026-01-02T00:00:00.000Z',
    _system: {
      bundleId: bundleId ?? undefined,
      group: {_ref: GROUP_ID, _weak: true},
      variants: variantRef ? [{_ref: variantRef, _key: 'k-123'}] : undefined,
    },
  }
}

const draftDefault = createVersion({id: `drafts.${GROUP_ID}`, bundleId: 'drafts'})
const publishedDefault = createVersion({id: GROUP_ID})
// Variant versions have opaque scope ids in place of a bundle
const draftVariant = createVersion({
  id: `versions.scopeDraft.${GROUP_ID}`,
  bundleId: 'drafts',
  variantRef: variantAlphaAudience._id,
})
const publishedVariant = createVersion({
  id: `versions.scopePublished.${GROUP_ID}`,
  bundleId: null,
  variantRef: variantAlphaAudience._id,
})

async function renderList(versions: VersionInfoDocumentStub[], documentVersions: string[]) {
  mockUseDocumentVersions.mockReturnValue({
    data: versions.map(({_id}) => _id),
    versions,
    error: null,
    loading: false,
  })
  const wrapper = await createTestProvider({config: {beta: {variants: {enabled: true}}}})

  render(<VersionsPreviewList documentType="author" documentVersions={documentVersions} />, {
    wrapper,
  })
}

describe('VersionsPreviewList', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mockUseAllVariants.mockReturnValue({
      data: [variantAlphaAudience],
      byId: new Map([[variantAlphaAudience._id, variantAlphaAudience]]),
      loading: false,
      error: undefined,
    })
  })

  it("previews a variant's versions with the variant's content, named by variant and bundle", async () => {
    const versions = [draftDefault, draftVariant, publishedVariant]
    await renderList(versions, [draftVariant._id, publishedVariant._id])

    expect(await screen.findByText(`${GROUP_ID} in drafts of alpha-audience`)).toBeInTheDocument()
    expect(screen.getByText(`${GROUP_ID} in published of alpha-audience`)).toBeInTheDocument()
    expect(screen.getByText('Alpha audience · Draft')).toBeInTheDocument()
    expect(screen.getByText('Alpha audience · Published')).toBeInTheDocument()
    expect(screen.queryByText(/scopeDraft|scopePublished/)).not.toBeInTheDocument()
  })

  it("names a variant's version in an agent bundle by that bundle, not as published", async () => {
    const agentVariant = createVersion({
      id: `versions.scopeAgent.${GROUP_ID}`,
      bundleId: 'agent-proposal',
      variantRef: variantAlphaAudience._id,
    })
    await renderList([draftDefault, agentVariant], [agentVariant._id])

    expect(
      await screen.findByText(`${GROUP_ID} in agent-proposal of alpha-audience`),
    ).toBeInTheDocument()
    expect(screen.getByText('Alpha audience · Agent changes')).toBeInTheDocument()
  })

  it('keeps naming versions outside any variant by their bundle', async () => {
    const versions = [draftDefault, publishedDefault, draftVariant]
    await renderList(versions, [draftDefault._id, publishedDefault._id])

    expect(await screen.findByText(`${GROUP_ID} in drafts of Default`)).toBeInTheDocument()
    expect(screen.getByText(`${GROUP_ID} in published of Default`)).toBeInTheDocument()
    expect(screen.getByText('Draft')).toBeInTheDocument()
    expect(screen.getByText('Published')).toBeInTheDocument()
  })
})
