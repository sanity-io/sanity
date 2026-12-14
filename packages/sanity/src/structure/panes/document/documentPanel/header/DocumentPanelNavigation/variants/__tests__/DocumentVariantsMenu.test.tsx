import {render, screen, within} from '@testing-library/react'
import {userEvent} from '@testing-library/user-event'
import {type SystemVariant, usePerspective} from 'sanity'
import {afterEach, beforeAll, beforeEach, describe, expect, it, type Mock, vi} from 'vitest'

import {createTestProvider} from '../../../../../../../../../test/testUtils/TestProvider'
import {useDocumentVersions} from '../../../../../../../../core/releases/hooks/useDocumentVersions'
import {type VersionInfoDocumentStub} from '../../../../../../../../core/releases/store/types'
import {useActiveReleases} from '../../../../../../../../core/releases/store/useActiveReleases'
import {isAgentBundleName} from '../../../../../../../../core/store/agent/createAgentBundlesStore'
import {useAgentVersionDisplay} from '../../../../../../../../core/store/agent/useAgentVersionDisplay'
import {getVersionFromId} from '../../../../../../../../core/util/draftUtils'
import {useAllVariants} from '../../../../../../../../core/variants/store/useAllVariants'
import {usePerspectiveNavigator} from '../../../../../../../hooks/usePerspectiveNavigator'
import {structureUsEnglishLocaleBundle} from '../../../../../../../i18n'
import {type DocumentPaneContextValue} from '../../../../../DocumentPaneContext'
import {useDocumentPane} from '../../../../../useDocumentPane'
import {usePaneVariant} from '../../../../../usePaneVariant'
import {
  createPerspective,
  createRelease,
  createVariant,
  createVersion,
  GROUP_ID,
} from '../../__tests__/fixtures'
import {DocumentVariantsMenu} from '../DocumentVariantsMenu'

vi.mock('sanity', async (importOriginal) => ({
  ...(await importOriginal()),
  usePerspective: vi.fn(),
}))

vi.mock(
  '../../../../../../../../core/releases/hooks/useDocumentVersions',
  async (importOriginal) => ({
    ...(await importOriginal()),
    useDocumentVersions: vi.fn(),
  }),
)
vi.mock('../../../../../../../../core/releases/store/useActiveReleases', () => ({
  useActiveReleases: vi.fn(),
}))

vi.mock('../../../../../../../../core/store/agent/useAgentVersionDisplay', () => ({
  useAgentVersionDisplay: vi.fn(),
}))
vi.mock('../../../../../../../../core/variants/store/useAllVariants', () => ({
  useAllVariants: vi.fn(),
}))
vi.mock('../../../../../useDocumentPane')
vi.mock('../../../../../usePaneVariant')
vi.mock('../../../../../../../hooks/usePerspectiveNavigator')

const mockUseActiveReleases = useActiveReleases as Mock<typeof useActiveReleases>
const mockUseAgentVersionDisplay = useAgentVersionDisplay as Mock<typeof useAgentVersionDisplay>
const mockUseAllVariants = useAllVariants as Mock<typeof useAllVariants>
const mockUseDocumentVersions = useDocumentVersions as Mock<typeof useDocumentVersions>
const mockUsePerspective = usePerspective as Mock<typeof usePerspective>
const mockUsePerspectiveNavigator = usePerspectiveNavigator as Mock<typeof usePerspectiveNavigator>
const mockUsePaneVariant = usePaneVariant as Mock<typeof usePaneVariant>
const follow = vi.fn()
const mockUseDocumentPane = useDocumentPane as Mock<() => Partial<DocumentPaneContextValue>>

/** The only agent bundle `useAgentVersionDisplay` keeps in these tests. */
const OWN_AGENT_BUNDLE = 'agent-mine'

const firstTime = createVariant('firstTime', 'First-time visitors')
const lapsed = createVariant('lapsed', 'Lapsed customers')
const language = createVariant('norwegian', 'Norwegian', 'language')
const summerSale = createRelease('rSummer', 'Summer sale')

const setVariant = vi.fn()
let wrapper: React.ComponentType<{children: React.ReactNode}>

function mockVariants(variants: SystemVariant[]) {
  mockUseAllVariants.mockReturnValue({
    data: variants,
    byId: new Map(variants.map((variant) => [variant._id, variant])),
    loading: false,
  })
}

function mockVersions(versions: VersionInfoDocumentStub[]) {
  mockUseDocumentVersions.mockReturnValue({
    data: versions.map((version) => version._id),
    versions,
    loading: false,
  })
}

async function openMenu() {
  await userEvent.click(await screen.findByTestId('document-variants-menu-button'))
  return screen.findByTestId('document-variants-menu')
}

beforeAll(async () => {
  wrapper = await createTestProvider({resources: [structureUsEnglishLocaleBundle]})
})

describe('DocumentVariantsMenu', () => {
  beforeEach(() => {
    mockUseDocumentPane.mockReturnValue({documentId: GROUP_ID})
    mockUsePerspective.mockReturnValue(createPerspective())
    mockUsePerspectiveNavigator.mockReturnValue({navigate: vi.fn(), setVariant})
    mockUsePaneVariant.mockReturnValue({
      local: false,
      variant: undefined,
      globalVariant: undefined,
      setVariant,
      follow,
    })
    mockUseActiveReleases.mockReturnValue({
      data: [summerSale],
      byId: new Map([[summerSale._id, summerSale]]),
      loading: false,
      dispatch: vi.fn(),
    })
    mockVariants([firstTime, lapsed, language])
    mockVersions([createVersion({bundle: 'published'})])
    // Non-agent versions pass through. Other users' agent bundles are removed, and the current
    // user's is labeled "Proposed changes", the way `useAgentVersionDisplay` filters.
    mockUseAgentVersionDisplay.mockImplementation((versionIds) => ({
      filteredVersionIds: versionIds.filter((id) => {
        const name = getVersionFromId(id)
        return !isAgentBundleName(name) || name === OWN_AGENT_BUNDLE
      }),
      getVersionDisplay: (id) =>
        getVersionFromId(id) === OWN_AGENT_BUNDLE
          ? {displayName: 'Proposed changes', tone: 'suggest'}
          : null,
    }))
  })

  afterEach(() => {
    vi.clearAllMocks()
  })

  it('renders nothing when there is no variant of the default type', async () => {
    mockVariants([language])

    render(
      <>
        <span data-testid="rendered" />
        <DocumentVariantsMenu />
      </>,
      {wrapper},
    )

    // The locale provider suspends on the first render.
    await screen.findByTestId('rendered')
    expect(screen.queryByTestId('document-variants-menu-button')).toBeNull()
    expect(screen.queryByTestId('document-variants-menu-divider')).toBeNull()
  })

  it('labels the trigger "Variants" when no variant is selected', async () => {
    render(<DocumentVariantsMenu />, {wrapper})

    const trigger = await screen.findByTestId('document-variants-menu-button')
    expect(trigger).toHaveTextContent('Variants')
    expect(screen.queryByTestId('dropdown-button-clear')).toBeNull()
  })

  it('names the selected variant on the trigger and clears it with the remove control', async () => {
    mockUsePerspective.mockReturnValue(createPerspective({selectedVariants: [firstTime]}))
    render(<DocumentVariantsMenu />, {wrapper})

    const trigger = await screen.findByTestId('document-variants-menu-button')
    expect(trigger).toHaveTextContent('First-time visitors')

    await userEvent.click(screen.getByTestId('dropdown-button-clear'))

    expect(setVariant).toHaveBeenCalledWith({type: 'variant', variantId: undefined})
  })

  it('hides the empty first section when the document is in no variant', async () => {
    mockVersions([createVersion({bundle: 'published'}), createVersion({bundle: 'drafts'})])
    render(<DocumentVariantsMenu />, {wrapper})

    const menu = await openMenu()

    const defaultItem = within(menu).getByTestId('document-variant-default')
    expect(defaultItem).toHaveTextContent('Default')
    expect(within(defaultItem).getByTestId('variant-version-count')).toHaveTextContent('2')

    // No empty header and no info icon: the menu lists the other variants only.
    expect(within(menu).queryByTestId('document-variants-menu-section-document')).toBeNull()
    expect(menu).not.toHaveTextContent('Variants of this document')
    expect(menu).not.toHaveTextContent('Has no variants')

    const otherSection = within(menu).getByTestId('document-variants-menu-section-other')
    expect(otherSection).toHaveTextContent('Other variants')
    expect(
      within(otherSection).getByTestId(`document-variant-${firstTime._id}`),
    ).toBeInTheDocument()
    expect(within(otherSection).getByTestId(`document-variant-${lapsed._id}`)).toBeInTheDocument()
    expect(within(menu).queryByTestId(`document-variant-${language._id}`)).toBeNull()
  })

  it('counts one per bundle in the variants the document has', async () => {
    mockVersions([
      createVersion({bundle: 'published'}),
      createVersion({bundle: 'drafts', variant: 'firstTime'}),
      createVersion({bundle: {release: 'rSummer'}, variant: 'firstTime'}),
    ])
    render(<DocumentVariantsMenu />, {wrapper})

    const menu = await openMenu()

    const documentSection = within(menu).getByTestId('document-variants-menu-section-document')
    expect(documentSection).toHaveTextContent('Variants of this document (1)')
    const firstTimeItem = within(documentSection).getByTestId(`document-variant-${firstTime._id}`)
    expect(firstTimeItem).toHaveTextContent('First-time visitors')
    expect(within(firstTimeItem).getByTestId('variant-version-count')).toHaveTextContent('2')

    const otherSection = within(menu).getByTestId('document-variants-menu-section-other')
    expect(otherSection).toHaveTextContent('Other variants')
    const lapsedItem = within(otherSection).getByTestId(`document-variant-${lapsed._id}`)
    expect(within(lapsedItem).queryByTestId('variant-version-count')).toBeNull()
  })

  it('names the bundles of the versions when hovering their count', async () => {
    mockVersions([
      createVersion({bundle: 'drafts'}),
      createVersion({bundle: 'published'}),
      createVersion({bundle: {release: 'rSummer'}, variant: 'firstTime'}),
      createVersion({bundle: 'drafts', variant: 'firstTime'}),
    ])
    render(<DocumentVariantsMenu />, {wrapper})

    const menu = await openMenu()

    const defaultItem = within(menu).getByTestId('document-variant-default')
    await userEvent.hover(within(defaultItem).getByTestId('variant-version-count'))
    expect(await screen.findByText('2 versions: Published, Draft')).toBeInTheDocument()

    const firstTimeItem = within(menu).getByTestId(`document-variant-${firstTime._id}`)
    await userEvent.hover(within(firstTimeItem).getByTestId('variant-version-count'))
    expect(await screen.findByText('2 versions: Draft, Summer sale')).toBeInTheDocument()
  })

  it("counts only the current user's agent bundle and names it Proposed changes", async () => {
    mockVersions([
      createVersion({bundle: 'published'}),
      createVersion({bundle: {agent: OWN_AGENT_BUNDLE}}),
      createVersion({bundle: {agent: 'agent-someone-else'}}),
      createVersion({bundle: {agent: 'agent-someone-else'}, variant: 'firstTime'}),
      createVersion({bundle: {agent: OWN_AGENT_BUNDLE}, variant: 'lapsed'}),
    ])
    render(<DocumentVariantsMenu />, {wrapper})

    const menu = await openMenu()

    const defaultItem = within(menu).getByTestId('document-variant-default')
    expect(within(defaultItem).getByTestId('variant-version-count')).toHaveTextContent('2')
    await userEvent.hover(within(defaultItem).getByTestId('variant-version-count'))
    expect(await screen.findByText('2 versions: Published, Proposed changes')).toBeInTheDocument()

    const documentSection = within(menu).getByTestId('document-variants-menu-section-document')
    expect(documentSection).toHaveTextContent('Variants of this document (1)')
    expect(within(documentSection).queryByTestId(`document-variant-${firstTime._id}`)).toBeNull()
    const lapsedItem = within(documentSection).getByTestId(`document-variant-${lapsed._id}`)
    expect(within(lapsedItem).getByTestId('variant-version-count')).toHaveTextContent('1')

    const otherSection = within(menu).getByTestId('document-variants-menu-section-other')
    const firstTimeItem = within(otherSection).getByTestId(`document-variant-${firstTime._id}`)
    expect(within(firstTimeItem).queryByTestId('variant-version-count')).toBeNull()
  })

  it('exposes the selected variant as the checked radio item', async () => {
    mockUsePerspective.mockReturnValue(createPerspective({selectedVariants: [firstTime]}))
    render(<DocumentVariantsMenu />, {wrapper})

    const menu = await openMenu()

    const selectedItem = within(menu).getByTestId(`document-variant-${firstTime._id}`)
    expect(selectedItem).toHaveAttribute('role', 'menuitemradio')
    expect(selectedItem).toHaveAttribute('aria-checked', 'true')
    const defaultItem = within(menu).getByTestId('document-variant-default')
    expect(defaultItem).toHaveAttribute('role', 'menuitemradio')
    expect(defaultItem).toHaveAttribute('aria-checked', 'false')
    expect(within(menu).getByLabelText('Search variant definitions…')).toBe(
      within(menu).getByPlaceholderText('Search variant definitions…'),
    )
  })

  it('marks a pane that follows the navbar with an outline and offers no way back', async () => {
    render(<DocumentVariantsMenu />, {wrapper})

    const trigger = await screen.findByTestId('document-variants-menu-button')
    expect(trigger).not.toHaveAttribute('data-local')
    const menu = await openMenu()
    expect(within(menu).queryByTestId('document-variant-follow-navbar')).toBeNull()
  })

  it('says when the pane holds a variant of its own, and follows the navbar again', async () => {
    mockUsePerspective.mockReturnValue(createPerspective({selectedVariants: [lapsed]}))
    mockUsePaneVariant.mockReturnValue({
      local: true,
      variant: 'variant:lapsed',
      globalVariant: 'variant:firstTime',
      setVariant,
      follow,
    })
    render(<DocumentVariantsMenu />, {wrapper})

    const trigger = await screen.findByTestId('document-variants-menu-button')
    expect(trigger).toHaveAttribute('data-local')
    expect(trigger).toHaveAttribute('aria-description', 'This pane only')
    const menu = await openMenu()
    const followItem = within(menu).getByTestId('document-variant-follow-navbar')
    expect(followItem).toHaveTextContent('Follow the navbar')
    expect(followItem).toHaveTextContent('First-time visitors')

    await userEvent.click(followItem)
    expect(follow).toHaveBeenCalledTimes(1)
    expect(setVariant).not.toHaveBeenCalled()
  })

  it('selects a variant of the default type', async () => {
    render(<DocumentVariantsMenu />, {wrapper})

    const menu = await openMenu()
    await userEvent.click(within(menu).getByTestId(`document-variant-${lapsed._id}`))

    expect(setVariant).toHaveBeenCalledWith({type: 'variant', variantId: lapsed._id})
  })

  it('filters the variants and says when nothing matches', async () => {
    render(<DocumentVariantsMenu />, {wrapper})

    const menu = await openMenu()
    const input = within(menu).getByPlaceholderText('Search variant definitions…')

    await userEvent.type(input, 'lapsed')
    expect(within(menu).getByTestId(`document-variant-${lapsed._id}`)).toBeInTheDocument()
    expect(within(menu).queryByTestId(`document-variant-${firstTime._id}`)).toBeNull()
    expect(within(menu).queryByTestId('document-variant-default')).toBeNull()
    // A filter hides the sections it leaves empty, the variants of this document included.
    expect(within(menu).queryByTestId('document-variants-menu-section-document')).toBeNull()

    await userEvent.clear(input)
    await userEvent.type(input, 'zzz')
    expect(within(menu).getByTestId('document-variants-menu-no-matches')).toHaveTextContent(
      'Nothing matches "zzz"',
    )
  })
})
