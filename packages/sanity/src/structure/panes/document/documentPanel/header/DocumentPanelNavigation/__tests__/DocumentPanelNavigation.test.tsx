import {render, screen} from '@testing-library/react'
import {userEvent} from '@testing-library/user-event'
import {type ObjectSchemaType, usePerspective} from 'sanity'
import {afterEach, beforeEach, describe, expect, it, type Mock, vi} from 'vitest'

import {createTestProvider} from '../../../../../../../../test/testUtils/TestProvider'
import {useDocumentVersions} from '../../../../../../../core/releases/hooks/useDocumentVersions'
import {useActiveReleases} from '../../../../../../../core/releases/store/useActiveReleases'
import {useReleasesToolAvailable} from '../../../../../../../core/schedules/hooks/useReleasesToolAvailable'
import {useSingleDocRelease} from '../../../../../../../core/singleDocRelease/context/SingleDocReleaseProvider'
import {useScheduledDraftsEnabled} from '../../../../../../../core/singleDocRelease/hooks/useScheduledDraftsEnabled'
import {useAgentVersionDisplay} from '../../../../../../../core/store/agent/useAgentVersionDisplay'
import {getVersionFromId} from '../../../../../../../core/util/draftUtils'
import {useAllVariants} from '../../../../../../../core/variants/store/useAllVariants'
import {usePerspectiveNavigator} from '../../../../../../hooks/usePerspectiveNavigator'
import {structureUsEnglishLocaleBundle} from '../../../../../../i18n'
import {type DocumentPaneContextValue} from '../../../../DocumentPaneContext'
import {useDocumentPane} from '../../../../useDocumentPane'
import {DocumentPanelNavigation} from '../DocumentPanelNavigation'
import {createPerspective, createRelease, createVariant, createVersion, GROUP_ID} from './fixtures'

vi.mock('sanity', async (importOriginal) => ({
  ...(await importOriginal()),
  usePerspective: vi.fn(),
}))

vi.mock('../../../../../../../core/releases/hooks/useDocumentVersions', async (importOriginal) => ({
  ...(await importOriginal()),
  useDocumentVersions: vi.fn(),
}))
vi.mock('../../../../../../../core/releases/store/useActiveReleases', () => ({
  useActiveReleases: vi.fn(),
}))
vi.mock('../../../../../../../core/singleDocRelease/hooks/useScheduledDraftsEnabled', () => ({
  useScheduledDraftsEnabled: vi.fn(),
}))

vi.mock('../../../../../../../core/schedules/hooks/useReleasesToolAvailable', () => ({
  useReleasesToolAvailable: vi.fn(),
}))
vi.mock(
  '../../../../../../../core/singleDocRelease/context/SingleDocReleaseProvider',
  async (importOriginal) => ({
    ...(await importOriginal()),
    useSingleDocRelease: vi.fn(),
  }),
)
vi.mock('../../../../../../../core/store/agent/useAgentVersionDisplay', () => ({
  useAgentVersionDisplay: vi.fn(),
}))
vi.mock('../../../../../../../core/variants/store/useAllVariants', () => ({
  useAllVariants: vi.fn(),
}))

vi.mock('../../../../useDocumentPane')
vi.mock('../../../../../../hooks/usePerspectiveNavigator')

const mockUseActiveReleases = useActiveReleases as Mock<typeof useActiveReleases>
const mockUseAgentVersionDisplay = useAgentVersionDisplay as Mock<typeof useAgentVersionDisplay>
const mockUseAllVariants = useAllVariants as Mock<typeof useAllVariants>
const mockUseDocumentVersions = useDocumentVersions as Mock<typeof useDocumentVersions>
const mockUsePerspective = usePerspective as Mock<typeof usePerspective>
const mockUseReleasesToolAvailable = useReleasesToolAvailable as Mock<
  typeof useReleasesToolAvailable
>
const mockUseScheduledDraftsEnabled = useScheduledDraftsEnabled as Mock<
  typeof useScheduledDraftsEnabled
>
const mockUseSingleDocRelease = useSingleDocRelease as Mock<typeof useSingleDocRelease>
const mockUseDocumentPane = useDocumentPane as Mock<() => Partial<DocumentPaneContextValue>>
const mockUsePerspectiveNavigator = usePerspectiveNavigator as Mock<typeof usePerspectiveNavigator>

const OWN_AGENT_BUNDLE = 'agent-mine'

const variantA = createVariant('variantA', 'Variant A')
const releaseA = createRelease('rA', 'Release A')
const scheduledDraft = createRelease('rScheduled', '', {
  cardinality: 'one',
  releaseType: 'scheduled',
  intendedPublishAt: '2026-11-15T12:00:00.000Z',
})
const versions = [
  createVersion({bundle: 'published'}),
  createVersion({bundle: {release: 'rA'}}),
  createVersion({bundle: {release: 'rScheduled'}}),
  createVersion({bundle: {agent: OWN_AGENT_BUNDLE}}),
]

const navigate = vi.fn()

async function renderNavigation(options: {variants: boolean}) {
  const wrapper = await createTestProvider({
    resources: [structureUsEnglishLocaleBundle],
    config: {
      beta: options.variants
        ? {variants: {enabled: true}}
        : {documentGroupInventory: {enabled: true}},
    },
  })
  render(<DocumentPanelNavigation />, {wrapper})
  return screen.findByTestId('document-version-menu-button')
}

/** Opens the versions menu and returns its item with the test id. */
async function openVersionMenuItem(testId: string) {
  await userEvent.click(screen.getByTestId('document-version-menu-button'))
  return screen.findByTestId(testId)
}

function expectInOrder(elements: HTMLElement[]) {
  for (let index = 1; index < elements.length; index++) {
    expect(elements[index - 1].compareDocumentPosition(elements[index])).toBe(
      Node.DOCUMENT_POSITION_FOLLOWING,
    )
  }
}

describe('DocumentPanelNavigation', () => {
  beforeEach(() => {
    mockUseDocumentPane.mockReturnValue({
      documentId: GROUP_ID,
      schemaType: {name: 'article', liveEdit: false} as ObjectSchemaType,
    })
    mockUsePerspective.mockReturnValue(createPerspective())
    mockUsePerspectiveNavigator.mockReturnValue({navigate, setVariant: vi.fn()})
    mockUseReleasesToolAvailable.mockReturnValue(true)
    mockUseScheduledDraftsEnabled.mockReturnValue(true)
    mockUseSingleDocRelease.mockReturnValue({onSetScheduledDraftPerspective: vi.fn()})
    mockUseAllVariants.mockReturnValue({
      data: [variantA],
      byId: new Map([[variantA._id, variantA]]),
      loading: false,
    })
    mockUseDocumentVersions.mockReturnValue({
      data: versions.map((version) => version._id),
      versions,
      loading: false,
    })
    mockUseActiveReleases.mockReturnValue({
      data: [releaseA, scheduledDraft],
      byId: new Map([
        [releaseA._id, releaseA],
        [scheduledDraft._id, scheduledDraft],
      ]),
      loading: false,
      dispatch: vi.fn(),
    })
    mockUseAgentVersionDisplay.mockImplementation((versionIds) => ({
      filteredVersionIds: versionIds.filter((id) => getVersionFromId(id) === OWN_AGENT_BUNDLE),
      getVersionDisplay: (id) =>
        getVersionFromId(id) === OWN_AGENT_BUNDLE
          ? {displayName: 'Proposed changes', tone: 'suggest'}
          : null,
    }))
  })

  afterEach(() => {
    vi.clearAllMocks()
  })

  it('renders the variants menu, the versions menu, the scheduled drafts menu and the agent badge in order', async () => {
    await renderNavigation({variants: true})

    expectInOrder([
      screen.getByTestId('document-variants-menu-button'),
      screen.getByTestId('document-variants-menu-divider'),
      screen.getByTestId('document-version-menu-button'),
      screen.getByTestId('document-scheduled-drafts-menu-button'),
      screen.getByTestId('document-panel-navigation-badge-agent'),
    ])
  })

  it('labels each picker with what it picks', async () => {
    await renderNavigation({variants: true})

    expectInOrder([
      screen.getByTestId('document-panel-navigation-label-variant'),
      screen.getByTestId('document-variants-menu-button'),
      screen.getByTestId('document-panel-navigation-label-version'),
      screen.getByTestId('document-version-menu-button'),
    ])
    expect(screen.getByTestId('document-panel-navigation-label-variant')).toHaveTextContent(
      'Variant',
    )
    expect(screen.getByTestId('document-panel-navigation-label-version')).toHaveTextContent(
      'Version',
    )
  })

  it('names Default on the labelled variants picker while no variant is selected', async () => {
    await renderNavigation({variants: true})

    expect(screen.getByTestId('document-variants-menu-button')).toHaveTextContent('Default')
  })

  it('labels only the versions picker without variants', async () => {
    await renderNavigation({variants: false})

    expect(screen.queryByTestId('document-panel-navigation-label-variant')).toBeNull()
    expect(screen.getByTestId('document-panel-navigation-label-version')).toBeInTheDocument()
  })

  it('shows Published, Draft and the releases in the versions menu instead of separate pills', async () => {
    await renderNavigation({variants: true})

    expect(screen.queryByTestId('document-panel-navigation-badge-published')).toBeNull()
    expect(screen.queryByTestId('document-panel-navigation-badge-draft')).toBeNull()
    expect(screen.queryByTestId('document-releases-menu-button')).toBeNull()

    await openVersionMenuItem('document-version-published')
    expect(screen.getByTestId('document-version-draft')).toBeInTheDocument()
    expect(screen.getByTestId('document-release-rA')).toBeInTheDocument()
    // Scheduled drafts keep their own menu
    expect(screen.queryByTestId('document-release-rScheduled')).toBeNull()
  })

  it('renders the versions menu without the variants menu with the document group inventory alone', async () => {
    await renderNavigation({variants: false})

    expect(screen.queryByTestId('document-variants-menu-button')).toBeNull()
    expect(screen.queryByTestId('document-variants-menu-divider')).toBeNull()
    expect(await openVersionMenuItem('document-version-draft')).toBeInTheDocument()
  })

  it('names the version in view on the trigger', async () => {
    await renderNavigation({variants: true})

    // The default perspective in these tests is Drafts
    expect(screen.getByTestId('document-version-menu-button')).toHaveTextContent('Draft')
  })

  it('marks the bundles the selected variant has no version in as inactive', async () => {
    await renderNavigation({variants: true})

    expect(await openVersionMenuItem('document-version-published')).toHaveAttribute('data-active')
    expect(screen.getByTestId('document-version-draft')).not.toHaveAttribute('data-active')
  })

  it('changes the global perspective when a version is picked, inactive ones included', async () => {
    await renderNavigation({variants: true})

    await userEvent.click(await openVersionMenuItem('document-version-draft'))
    expect(navigate).toHaveBeenLastCalledWith('drafts')

    await userEvent.click(await openVersionMenuItem('document-version-published'))
    expect(navigate).toHaveBeenLastCalledWith('published')

    await userEvent.click(await openVersionMenuItem('document-release-rA'))
    expect(navigate).toHaveBeenLastCalledWith(releaseA)
  })
})
