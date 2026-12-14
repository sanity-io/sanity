import {type ReleaseDocument} from '@sanity/client'
import {render, screen} from '@testing-library/react'
import {userEvent} from '@testing-library/user-event'
import {describe, expect, it, vi} from 'vitest'

import {createTestProvider} from '../../../../../../test/testUtils/TestProvider'
import {type DocumentInVariantGroup} from '../types'
import {VariantDocumentBundleChips} from '../variantDocumentTable/VariantDocumentBundleChips'

const telemetryMock = vi.hoisted(() => ({
  log: vi.fn(),
}))

vi.mock('@sanity/telemetry/react', () => ({
  useTelemetry: vi.fn(() => telemetryMock),
}))

vi.mock('sanity/router', async (importOriginal) => ({
  ...(await importOriginal()),
  IntentLink: vi.fn(({children, intent, searchParams, params, ...props}) => (
    <a data-testid="release-intent-link" data-intent={intent} {...props}>
      {children}
    </a>
  )),
}))

const activeRelease = {
  _id: '_.releases.rASAP',
  _type: 'system.release',
  _rev: 'rev-1',
  _createdAt: '2025-01-01T00:00:00Z',
  _updatedAt: '2025-01-01T00:00:00Z',
  state: 'active',
  metadata: {
    title: 'Summer launch',
    releaseType: 'asap',
  },
} as const

const fallRelease = {
  _id: '_.releases.rFall',
  _type: 'system.release',
  _rev: 'rev-2',
  _createdAt: '2025-01-01T00:00:00Z',
  _updatedAt: '2025-01-01T00:00:00Z',
  state: 'active',
  metadata: {
    title: 'Fall campaign',
    releaseType: 'asap',
  },
} as const

const releasesById = new Map<string, ReleaseDocument>([
  [activeRelease._id, activeRelease as unknown as ReleaseDocument],
  [fallRelease._id, fallRelease as unknown as ReleaseDocument],
])

// @ts-expect-error -- pre-existing, fix later
const groupedRow: DocumentInVariantGroup = {
  memoKey: 'group-1',
  groupId: 'article-1',
  document: {
    _id: 'published.scope.article-1',
    _type: 'article',
    _rev: 'rev-1',
    _createdAt: '2025-06-01T00:00:00Z',
    _updatedAt: '2025-06-03T00:00:00Z',
    publishedDocumentExists: true,
  },
  version: {
    documentId: 'published.scope.article-1',
    releaseRef: null,
    updatedAt: '2025-06-03T00:00:00Z',
  },
  versions: [
    {
      documentId: 'published.scope.article-1',
      releaseRef: null,
      updatedAt: '2025-06-03T00:00:00Z',
    },
    {
      documentId: 'drafts.scope.article-1',
      bundleId: 'drafts',
      releaseRef: null,
      updatedAt: '2025-06-01T00:00:00Z',
    },
    {
      documentId: 'versions.rASAP.scope.article-1',
      bundleId: 'rASAP',
      releaseRef: '_.releases.rASAP',
      updatedAt: '2025-06-02T00:00:00Z',
    },
  ],
}

describe('VariantDocumentBundleChips', () => {
  it('shows the first bundle chip and collapses the rest into a "+N" overflow badge', async () => {
    const wrapper = await createTestProvider()

    render(
      <VariantDocumentBundleChips versions={groupedRow.versions} releasesById={releasesById} />,
      {wrapper},
    )

    // Only the first bundle (published) renders inline; the fixed-width cell never crops.
    expect(screen.getByText('Published')).toBeInTheDocument()
    expect(screen.getByTestId('variant-bundle-chips-overflow')).toHaveTextContent('+2')
    // The overflowed bundles are in the tooltip, which only mounts while it is open.
    expect(screen.queryByText('Draft')).toBeNull()
    expect(screen.queryByText('Summer launch')).toBeNull()
    await userEvent.hover(screen.getByTestId('variant-bundle-chips-overflow'))
    expect(await screen.findByText('Draft')).toBeVisible()
    expect(screen.getByText('Summer launch')).toBeVisible()
  })

  it('renders a single release chip with an intent link and no overflow badge', async () => {
    const wrapper = await createTestProvider()

    render(
      <VariantDocumentBundleChips
        versions={[groupedRow.versions[2]!]}
        releasesById={releasesById}
      />,
      {wrapper},
    )

    expect(screen.getByText('Summer launch')).toBeInTheDocument()
    expect(screen.getByTestId('release-intent-link')).toHaveAttribute('data-intent', 'release')
    expect(screen.queryByTestId('variant-bundle-chips-overflow')).not.toBeInTheDocument()
  })

  it('reports following a release chip to the release detail page', async () => {
    const wrapper = await createTestProvider()

    render(
      <VariantDocumentBundleChips
        versions={[groupedRow.versions[2]!]}
        releasesById={releasesById}
      />,
      {wrapper},
    )
    await userEvent.click(screen.getByTestId('release-intent-link'))

    expect(telemetryMock.log).toHaveBeenCalledWith(
      expect.objectContaining({name: 'Release Detail Link Clicked'}),
      {location: 'variant_detail'},
    )
  })

  it('shows the primary bundle chip first when versions are not in sort order', async () => {
    const wrapper = await createTestProvider()
    const versions = [
      {
        documentId: 'versions.rASAP.scope.article-1',
        bundleId: 'rASAP',
        releaseRef: '_.releases.rASAP',
        updatedAt: '2025-06-02T00:00:00Z',
      },
      {
        documentId: 'versions.rFall.scope.article-1',
        bundleId: 'rFall',
        releaseRef: '_.releases.rFall',
        updatedAt: '2025-06-02T00:00:00Z',
      },
    ]

    render(<VariantDocumentBundleChips versions={versions} releasesById={releasesById} />, {
      wrapper,
    })

    expect(screen.getByText('Fall campaign')).toBeInTheDocument()
    expect(screen.getByTestId('variant-bundle-chips-overflow')).toHaveTextContent('+1')
    expect(screen.queryByText('Summer launch')).toBeNull()
    await userEvent.hover(screen.getByTestId('variant-bundle-chips-overflow'))
    expect(await screen.findByText('Summer launch')).toBeVisible()
  })
})
