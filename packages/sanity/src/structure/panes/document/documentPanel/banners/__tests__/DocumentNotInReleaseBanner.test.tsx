import {type ReleaseDocument} from '@sanity/client'
import {render, screen} from '@testing-library/react'
import {type PerspectiveContextValue, usePerspective} from 'sanity'
import {beforeEach, describe, expect, it, type Mock, vi} from 'vitest'

import {createTestProvider} from '../../../../../../../test/testUtils/TestProvider'
import {type TargetDocumentState} from '../../../../../../core/hooks/useTargetDocumentState'
import {useVersionOperations} from '../../../../../../core/releases/hooks/useVersionOperations'
import {structureUsEnglishLocaleBundle} from '../../../../../i18n'
import {useDocumentPane} from '../../../useDocumentPane'
import {DocumentBannerView} from '../DocumentBanner'
import {useDocumentNotInReleaseBanner} from '../DocumentNotInReleaseBanner'

vi.mock('../../../../../../core/releases/hooks/useVersionOperations', () => ({
  useVersionOperations: vi.fn(),
}))
vi.mock('../../../useDocumentPane', () => ({useDocumentPane: vi.fn()}))
vi.mock('sanity', async () => {
  const sanity = await vi.importActual('sanity')
  return {...sanity, usePerspective: vi.fn()}
})

const mockUseVersionOperations = useVersionOperations as Mock<typeof useVersionOperations>
const mockUseDocumentPane = useDocumentPane as Mock<typeof useDocumentPane>
const mockUsePerspective = usePerspective as Mock<typeof usePerspective>

const DOCUMENT_ID = 'article-1'

function release(
  releaseType: ReleaseDocument['metadata']['releaseType'],
  overrides: Partial<ReleaseDocument> = {},
): ReleaseDocument {
  return {
    _id: '_.releases.rSpring',
    _type: 'system.release',
    _rev: 'rev-1',
    _createdAt: '2025-01-02T12:00:00Z',
    _updatedAt: '2025-01-03T12:00:00Z',
    name: 'rSpring',
    state: 'active',
    metadata: {title: 'Spring launch', releaseType},
    ...overrides,
  } as ReleaseDocument
}

const PUBLISHED = {
  _id: DOCUMENT_ID,
  _type: 'article',
  _rev: 'rev-1',
  _createdAt: '2025-01-02T12:00:00Z',
  _updatedAt: '2025-01-03T12:00:00Z',
}

function DocumentNotInReleaseBanner() {
  return <DocumentBannerView banner={useDocumentNotInReleaseBanner()} />
}

async function renderBanner({
  currentRelease,
  variantsEnabled = true,
  targetDocument,
}: {
  currentRelease: ReleaseDocument | string
  variantsEnabled?: boolean
  /** The document's version in the release, when it has one. */
  targetDocument?: {_id: string}
}) {
  mockUsePerspective.mockReturnValue({
    selectedPerspective: currentRelease,
    selectedPerspectiveName:
      typeof currentRelease === 'string' ? currentRelease : currentRelease.name,
  } as PerspectiveContextValue)
  mockUseDocumentPane.mockReturnValue({
    displayed: PUBLISHED,
    value: PUBLISHED,
    ready: true,
    editState: {ready: true, draft: null, published: PUBLISHED, version: null},
    targetDocumentState: {status: 'ready', targetDocument} as TargetDocumentState,
  } as ReturnType<typeof useDocumentPane>)

  const wrapper = await createTestProvider({
    resources: [structureUsEnglishLocaleBundle],
    config: variantsEnabled ? {beta: {variants: {enabled: true}}} : undefined,
  })
  return render(<DocumentNotInReleaseBanner />, {wrapper})
}

/** The banner's sentence, with the chip's text inline */
async function sentence() {
  const text = await screen.findByText(
    (_, element) =>
      element?.getAttribute('data-ui') === 'Text' &&
      Boolean(element.textContent?.startsWith("This document isn't in the")),
  )
  return text.textContent?.replace(/\s+/g, ' ').trim()
}

describe('DocumentNotInReleaseBanner', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mockUseVersionOperations.mockReturnValue({
      createVersion: vi.fn(),
    } as unknown as ReturnType<typeof useVersionOperations>)
  })

  it('keeps the earlier copy with Variants off', async () => {
    await renderBanner({currentRelease: release('asap'), variantsEnabled: false})

    expect(await screen.findByRole('button', {name: 'Add to release'})).toBeEnabled()
    expect(screen.getByText(/Not in the/).textContent).toMatch(
      /Not in the\s*Spring launch\s*release\./,
    )
  })

  it.each(['asap', 'undecided', 'scheduled'] as const)(
    'uses one sentence for an open %s release',
    async (releaseType) => {
      await renderBanner({currentRelease: release(releaseType)})

      expect(await sentence()).toBe("This document isn't in the release Spring launch yet.")
      expect(screen.getByRole('button', {name: 'Add to release'})).toBeEnabled()
    },
  )

  it('drops "yet" and the action for a scheduled release, which is locked', async () => {
    await renderBanner({currentRelease: release('scheduled', {state: 'scheduled'})})

    expect(await sentence()).toBe("This document isn't in the release Spring launch.")
    expect(screen.queryByRole('button', {name: 'Add to release'})).not.toBeInTheDocument()
  })

  it('names a release id that has not loaded yet as a release, matching its action', async () => {
    await renderBanner({currentRelease: 'rSpring'})

    expect(await sentence()).toMatch(/^This document isn't in the release rSpring/)
    expect(screen.getByRole('button', {name: 'Add to release'})).toBeInTheDocument()
  })

  it('names an agent bundle as a bundle, matching its action', async () => {
    await renderBanner({currentRelease: 'agent-abc123'})

    expect(await sentence()).toMatch(/^This document isn't in the bundle agent-abc123/)
    expect(screen.getByRole('button', {name: 'Add to bundle'})).toBeInTheDocument()
  })

  it('shows nothing once the document has a version in the release', async () => {
    await renderBanner({
      currentRelease: release('asap'),
      targetDocument: {_id: `versions.rSpring.${DOCUMENT_ID}`},
    })

    expect(screen.queryByRole('button', {name: 'Add to release'})).not.toBeInTheDocument()
  })

  it('shows nothing in the drafts perspective', async () => {
    await renderBanner({currentRelease: 'drafts'})

    expect(screen.queryByRole('button', {name: 'Add to release'})).not.toBeInTheDocument()
  })
})
