import {render, screen} from '@testing-library/react'
import {beforeEach, describe, expect, expectTypeOf, it, type Mock, vi} from 'vitest'

import {
  type DocumentBannerDescription,
  type DocumentBannerId,
} from '../../../../../../document-editor/banners/types'
import {useDocumentBanner} from '../../../../../../document-editor/banners/useDocumentBanner'
import {useArchivedReleaseDocumentBanner} from '../ArchivedReleaseDocumentBanner'
import {useCanvasLinkedBanner} from '../CanvasLinkedBanner'
import {useChooseNewDocumentDestinationBanner} from '../ChooseNewDocumentDestinationBanner'
import {useArchivedSelectedReleaseBanner, useDeletedDocumentBanner} from '../DeletedDocumentBanners'
import {useDeprecatedDocumentTypeBanner} from '../DeprecatedDocumentTypeBanner'
import {DocumentBannerProvider} from '../DocumentBannerProvider'
import {useDocumentNotInReleaseBanner} from '../DocumentNotInReleaseBanner'
import {useDocumentNotInVariantBanner} from '../DocumentNotInVariantBanner'
import {useInsufficientPermissionBanner} from '../InsufficientPermissionBanner'
import {useObsoleteDraftBanner} from '../ObsoleteDraftBanner'
import {useOpenReleaseToEditBanner} from '../OpenReleaseToEditBanner'
import {usePausedScheduledDraftBanner} from '../PausedScheduledDraftBanner'
import {useReferenceChangedBanner} from '../ReferenceChangedBanner'
import {useRevisionNotFoundBanner} from '../RevisionNotFoundBanner'
import {useScheduledDraftOverrideBanner} from '../ScheduledDraftOverrideBanner'
import {useScheduledReleaseBanner} from '../ScheduledReleaseBanner'
import {useSeeDraftBanner} from '../SeeDraftBanner'
import {useUnpublishedDocumentBanner} from '../UnpublishedDocumentBanner'
import {useVariantDefinitionNotFoundBanner} from '../VariantDefinitionNotFoundBanner'

vi.mock('../ArchivedReleaseDocumentBanner', () => ({useArchivedReleaseDocumentBanner: vi.fn()}))
vi.mock('../CanvasLinkedBanner', () => ({useCanvasLinkedBanner: vi.fn()}))
vi.mock('../ChooseNewDocumentDestinationBanner', () => ({
  useChooseNewDocumentDestinationBanner: vi.fn(),
}))
vi.mock('../DeletedDocumentBanners', () => ({
  useArchivedSelectedReleaseBanner: vi.fn(),
  useDeletedDocumentBanner: vi.fn(),
}))
vi.mock('../DeprecatedDocumentTypeBanner', () => ({useDeprecatedDocumentTypeBanner: vi.fn()}))
vi.mock('../DocumentNotInReleaseBanner', () => ({useDocumentNotInReleaseBanner: vi.fn()}))
vi.mock('../DocumentNotInVariantBanner', () => ({useDocumentNotInVariantBanner: vi.fn()}))
vi.mock('../InsufficientPermissionBanner', () => ({useInsufficientPermissionBanner: vi.fn()}))
vi.mock('../ObsoleteDraftBanner', () => ({useObsoleteDraftBanner: vi.fn()}))
vi.mock('../OpenReleaseToEditBanner', () => ({useOpenReleaseToEditBanner: vi.fn()}))
vi.mock('../PausedScheduledDraftBanner', () => ({usePausedScheduledDraftBanner: vi.fn()}))
vi.mock('../ReferenceChangedBanner', () => ({useReferenceChangedBanner: vi.fn()}))
vi.mock('../RevisionNotFoundBanner', () => ({useRevisionNotFoundBanner: vi.fn()}))
vi.mock('../ScheduledDraftOverrideBanner', () => ({useScheduledDraftOverrideBanner: vi.fn()}))
vi.mock('../ScheduledReleaseBanner', () => ({useScheduledReleaseBanner: vi.fn()}))
vi.mock('../SeeDraftBanner', () => ({useSeeDraftBanner: vi.fn()}))
vi.mock('../UnpublishedDocumentBanner', () => ({useUnpublishedDocumentBanner: vi.fn()}))
vi.mock('../VariantDefinitionNotFoundBanner', () => ({
  useVariantDefinitionNotFoundBanner: vi.fn(),
}))

type BannerHook = () => DocumentBannerDescription | null

/** Every banner, in the order the pane decides between them. */
const PRIORITY = [
  ['archived-release', useArchivedReleaseDocumentBanner],
  ['deleted-document', useDeletedDocumentBanner],
  ['choose-new-document-destination', useChooseNewDocumentDestinationBanner],
  ['paused-scheduled-draft', usePausedScheduledDraftBanner],
  ['scheduled-release', useScheduledReleaseBanner],
  ['variant-definition-not-found', useVariantDefinitionNotFoundBanner],
  ['document-not-in-variant', useDocumentNotInVariantBanner],
  ['document-not-in-release', useDocumentNotInReleaseBanner],
  ['obsolete-draft', useObsoleteDraftBanner],
  ['scheduled-draft-override', useScheduledDraftOverrideBanner],
  ['insufficient-permission', useInsufficientPermissionBanner],
  ['revision-not-found', useRevisionNotFoundBanner],
  ['reference-changed', useReferenceChangedBanner],
  ['deprecated-document-type', useDeprecatedDocumentTypeBanner],
  ['canvas-linked', useCanvasLinkedBanner],
  ['archived-selected-release', useArchivedSelectedReleaseBanner],
  ['unpublished-document', useUnpublishedDocumentBanner],
  ['see-draft', useSeeDraftBanner],
  ['open-release-to-edit', useOpenReleaseToEditBanner],
] as const satisfies readonly (readonly [DocumentBannerId, BannerHook])[]

function applies(...ids: DocumentBannerId[]) {
  for (const [id, hook] of PRIORITY) {
    vi.mocked(hook as Mock<BannerHook>).mockReturnValue(ids.includes(id) ? {content: id} : null)
  }
}

function ShownBanner() {
  return <output data-testid="shown-banner">{useDocumentBanner()?.id ?? 'none'}</output>
}

/** Renders the provider the way `DocumentPanel` does, which decides the reference-changed banner. */
function PanelBanners() {
  // A memoized element would let `rerender` skip the provider
  'use no memo'
  return (
    <DocumentBannerProvider referenceChangedBanner={useReferenceChangedBanner()}>
      <ShownBanner />
    </DocumentBannerProvider>
  )
}

function renderProvider() {
  return render(<PanelBanners />)
}

describe('DocumentBannerProvider', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('lists every banner id in this test', () => {
    expectTypeOf<(typeof PRIORITY)[number][0]>().toEqualTypeOf<DocumentBannerId>()
  })

  it('gives each banner its own id', () => {
    const shownIds = PRIORITY.map(([id]) => {
      applies(id)
      const {unmount} = renderProvider()
      const shownId = screen.getByTestId('shown-banner').textContent
      unmount()
      return shownId
    })

    expect(shownIds).toEqual(PRIORITY.map(([id]) => id))
    expect(new Set(shownIds).size).toBe(PRIORITY.length)
  })

  it('shares no banner when none applies', () => {
    applies()
    renderProvider()

    expect(screen.getByTestId('shown-banner')).toHaveTextContent('none')
  })

  it.each(PRIORITY.map(([id], index) => ({id, below: PRIORITY.slice(index + 1)})))(
    'shows $id over every banner below it',
    ({id, below}) => {
      applies(id, ...below.map(([belowId]) => belowId))
      renderProvider()

      expect(screen.getByTestId('shown-banner')).toHaveTextContent(id)
    },
  )

  it('asks every banner on every render, whichever wins', () => {
    applies('archived-release')
    const {rerender} = renderProvider()
    rerender(<PanelBanners />)

    for (const [, hook] of PRIORITY) {
      expect(hook).toHaveBeenCalledTimes(2)
    }
  })
})
