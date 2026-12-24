import {type ReleaseDocument} from '@sanity/client'
import {act, render, screen, waitFor, within} from '@testing-library/react'
import {userEvent} from '@testing-library/user-event'
import {type SystemVariant, usePerspective} from 'sanity'
import {defineLocaleResourceBundle} from 'sanity/i18n'
import {useRouter} from 'sanity/router'
import {beforeEach, describe, expect, it, type Mock, onTestFinished, vi} from 'vitest'

import {createTestProvider} from '../../../../../../../test/testUtils/TestProvider'
import {useGetDefaultPerspective} from '../../../../../../core/perspective/useGetDefaultPerspective'
import {useSetPerspective} from '../../../../../../core/perspective/useSetPerspective'
import {useDocumentVersions} from '../../../../../../core/releases/hooks/useDocumentVersions'
import {type VersionInfoDocumentStub} from '../../../../../../core/releases/store/types'
import {useVariantDocumentOperations} from '../../../../../../core/variants/hooks/useVariantDocumentOperations'
import {type PaneRouterContextValue} from '../../../../../components/paneRouter/types'
import {PaneRouterContext} from '../../../../../components/paneRouter/usePaneRouter'
import {structureLocaleNamespace, structureUsEnglishLocaleBundle} from '../../../../../i18n'
import {CREATE_VARIANT_PARAM, DOCUMENT_GROUP_INSPECTOR_NAME} from '../../../constants'
import {useDocumentPane} from '../../../useDocumentPane'
import {DocumentBannerView} from '../DocumentBanner'
import {type NotInVariantBannerCase, useNotInVariantBanner} from '../DocumentNotInVariantBanner'

vi.mock('../../../useDocumentPane', () => ({
  useDocumentPane: vi.fn(),
}))

vi.mock('sanity', async () => {
  const sanity = await vi.importActual('sanity')
  return {
    ...sanity,
    usePerspective: vi.fn(),
  }
})

vi.mock('../../../../../../core/releases/hooks/useDocumentVersions', async (importOriginal) => ({
  ...(await importOriginal()),
  useDocumentVersions: vi.fn(),
}))

vi.mock('../../../../../../core/perspective/useGetDefaultPerspective', async (importOriginal) => ({
  ...(await importOriginal()),
  useGetDefaultPerspective: vi.fn(),
}))
vi.mock(
  '../../../../../../core/variants/hooks/useVariantDocumentOperations',
  async (importOriginal) => ({
    ...(await importOriginal()),
    useVariantDocumentOperations: vi.fn(),
  }),
)

vi.mock('../../../../../../core/perspective/useSetPerspective', async (importOriginal) => ({
  ...(await importOriginal()),
  useSetPerspective: vi.fn(),
}))

vi.mock('sanity/router', async () => {
  const router = await vi.importActual('sanity/router')
  return {...router, useRouter: vi.fn()}
})

const mockUseDocumentPane = useDocumentPane as Mock<typeof useDocumentPane>
const mockUsePerspective = usePerspective as Mock<typeof usePerspective>
const mockUseDocumentVersions = useDocumentVersions as Mock<typeof useDocumentVersions>
const mockUseVariantDocumentOperations = useVariantDocumentOperations as Mock<
  typeof useVariantDocumentOperations
>
const mockUseGetDefaultPerspective = useGetDefaultPerspective as Mock<
  typeof useGetDefaultPerspective
>

const mockUseSetPerspective = useSetPerspective as Mock<typeof useSetPerspective>
const mockUseRouter = useRouter as Mock<typeof useRouter>

const createVariantDocument = vi.fn()
const setPerspective = vi.fn()
const navigateIntent = vi.fn()
const setParams = vi.fn()

const DOCUMENT_ID = 'article-1'
const VARIANT_TITLE = 'Alpha audience'

const variantAlphaAudience: SystemVariant = {
  _id: '_.variants.alpha-audience',
  _type: 'system.variant',
  _createdAt: '2025-01-03T00:00:00Z',
  _updatedAt: '2025-01-03T00:00:00Z',
  _rev: 'rev-alpha-audience',
  conditions: [
    {_key: 'audience', name: 'audience', value: 'alpha'},
    {_key: 'locale', name: 'locale', value: 'en-US'},
  ],
  priority: 2,
  metadata: {
    title: VARIANT_TITLE,
    description: [],
  },
}

const existingDocumentValue = {
  _id: `drafts.${DOCUMENT_ID}`,
  _type: 'article',
  _createdAt: '2024-01-01T00:00:00Z',
  _updatedAt: '2024-01-02T00:00:00Z',
  _rev: 'doc-rev-1',
  title: 'Existing article',
}

const newDocumentValue = {
  _id: `drafts.${DOCUMENT_ID}`,
  _type: 'article',
  title: 'New article',
}

// @ts-expect-error -- partial release fixture for perspective title tests
const titledRelease: ReleaseDocument = {
  _id: '_.releases.rSummer',
  _type: 'system.release',
  _rev: 'release-rev',
  _createdAt: '2024-01-01T00:00:00Z',
  _updatedAt: '2024-01-01T00:00:00Z',
  state: 'active',
  metadata: {
    title: 'Summer release',
    releaseType: 'asap',
  },
}

// @ts-expect-error -- partial release fixture for perspective title tests
const untitledRelease: ReleaseDocument = {
  _id: '_.releases.rUntitled',
  _type: 'system.release',
  _rev: 'release-rev',
  _createdAt: '2024-01-01T00:00:00Z',
  _updatedAt: '2024-01-01T00:00:00Z',
  state: 'active',
  metadata: {
    title: '',
    releaseType: 'asap',
  },
}

// @ts-expect-error -- partial release fixture
const scheduledRelease: ReleaseDocument = {
  _id: '_.releases.rScheduled',
  _type: 'system.release',
  _rev: 'release-rev',
  _createdAt: '2024-01-01T00:00:00Z',
  _updatedAt: '2024-01-01T00:00:00Z',
  state: 'scheduled',
  metadata: {
    title: 'Spring launch',
    releaseType: 'scheduled',
  },
}

function perspectiveState(
  selectedPerspective: ReturnType<typeof usePerspective>['selectedPerspective'],
  selectedPerspectiveName: string | undefined,
  selectedVariants: SystemVariant[] = [variantAlphaAudience],
): ReturnType<typeof usePerspective> {
  const isRelease =
    typeof selectedPerspectiveName === 'string' && selectedPerspectiveName.startsWith('r')
  return {
    selectedPerspective,
    selectedPerspectiveName,
    selectedReleaseId: isRelease ? selectedPerspectiveName : undefined,
    perspectiveStack: isRelease
      ? [selectedPerspectiveName, 'drafts']
      : [selectedPerspectiveName ?? 'drafts'],
    excludedPerspectives: [],
    selectedVariantNames: ['alpha-audience'],
    selectedVariants,
    // oxlint-disable-next-line typescript/no-deprecated
    selectedVariantName: 'alpha-audience',
    // oxlint-disable-next-line typescript/no-deprecated
    selectedVariant: selectedVariants[0],
    bundle: selectedPerspectiveName ?? 'drafts',
  } as ReturnType<typeof usePerspective>
}

const versionStub = (
  stub: Pick<VersionInfoDocumentStub, '_id' | '_rev' | '_system'>,
): VersionInfoDocumentStub => ({
  _createdAt: '2024-01-01T00:00:00Z',
  _updatedAt: '2024-01-01T00:00:00Z',
  _type: 'article',
  ...stub,
})

async function expectBannerMessage(expected: string) {
  await waitFor(() => {
    expect(
      screen.getByTestId('document-not-in-variant-banner').textContent?.replaceAll('\u00a0', ' '),
    ).toBe(expected)
  })
}

const CREATE_IN_DRAFTS: NotInVariantBannerCase = {kind: 'create', perspective: 'drafts'}

/**
 * The text that published translations carry for the key this banner used before the open beta,
 * with its original tags. A studio with a locale package installed resolves the key to this.
 */
const shippedNotInVariantBundle = defineLocaleResourceBundle({
  locale: 'en-US',
  namespace: structureLocaleNamespace,
  resources: {
    'banners.variant.not-in-variant':
      'Ingen <PerspectiveTitle>{{perspectiveTitle}}</PerspectiveTitle> variant finns för <VariantBadge>{{variantTitle}}</VariantBadge>.',
  },
})

function DocumentNotInVariantBanner({bannerCase}: {bannerCase: NotInVariantBannerCase}) {
  return <DocumentBannerView banner={useNotInVariantBanner(bannerCase)} />
}

async function renderBanner(
  bannerCase: NotInVariantBannerCase = CREATE_IN_DRAFTS,
  paneParams: Record<string, string> = {},
  extraResources: ReturnType<typeof defineLocaleResourceBundle>[] = [],
) {
  const wrapper = await createTestProvider({
    resources: [structureUsEnglishLocaleBundle, ...extraResources],
    // The variant banners are an open beta surface: they only show with Variants on
    config: {beta: {variants: {enabled: true}}},
  })

  return render(
    <PaneRouterContext.Provider
      value={{params: paneParams, setParams} as unknown as PaneRouterContextValue}
    >
      <DocumentNotInVariantBanner bannerCase={bannerCase} />
    </PaneRouterContext.Provider>,
    {wrapper},
  )
}

describe('DocumentNotInVariantBanner', () => {
  beforeEach(() => {
    vi.clearAllMocks()

    mockUseGetDefaultPerspective.mockReturnValue('drafts')
    mockUseDocumentVersions.mockReturnValue({
      data: [],
      versions: [],
      error: null,
      loading: false,
    })
    mockUseVariantDocumentOperations.mockReturnValue({
      createVariantDocument,
      duplicateVariantDocuments: vi.fn(),
    })
    createVariantDocument.mockResolvedValue({transactionId: 'tx-1'})
    mockUseSetPerspective.mockReturnValue(setPerspective)
    mockUseRouter.mockReturnValue({navigateIntent} as unknown as ReturnType<typeof useRouter>)

    mockUseDocumentPane.mockReturnValue({
      documentId: DOCUMENT_ID,
      value: existingDocumentValue,
    } as unknown as ReturnType<typeof useDocumentPane>)

    mockUsePerspective.mockReturnValue({
      selectedPerspective: 'drafts',
      selectedPerspectiveName: undefined,
      selectedReleaseId: undefined,
      perspectiveStack: ['drafts'],
      excludedPerspectives: [],
      selectedVariantNames: ['alpha-audience'],
      selectedVariants: [variantAlphaAudience],
      // oxlint-disable-next-line typescript/no-deprecated
      selectedVariantName: 'alpha-audience',
      // oxlint-disable-next-line typescript/no-deprecated
      selectedVariant: variantAlphaAudience,
      bundle: 'drafts',
    })
  })

  describe('copy and actions per case', () => {
    it('Drafts: names the variant as a chip and offers Create variant', async () => {
      await renderBanner()

      await expectBannerMessage(
        'This document has no draft for the variant Alpha audience yet. Create one to start editing.',
      )
      expect(
        within(screen.getByTestId('document-not-in-variant-banner')).getByTestId(
          'variant-banner-variant-chip',
        ).textContent,
      ).toBe(VARIANT_TITLE)
      expect(screen.getByRole('button', {name: 'Create variant'})).toBeInTheDocument()
    })

    it('does not read the shipped key, whose translations carry other tags', async () => {
      // Published locales still translate the old key with a PerspectiveTitle tag, which this
      // banner does not render: reading it would throw "Component not found".
      await renderBanner(CREATE_IN_DRAFTS, {}, [shippedNotInVariantBundle])

      await expectBannerMessage(
        'This document has no draft for the variant Alpha audience yet. Create one to start editing.',
      )
    })

    it('uses the variant id as the variant title when metadata title is missing', async () => {
      const untitledVariant = {...variantAlphaAudience, metadata: undefined}
      mockUsePerspective.mockReturnValue(perspectiveState('drafts', undefined, [untitledVariant]))

      await renderBanner()

      await expectBannerMessage(
        'This document has no draft for the variant alpha-audience yet. Create one to start editing.',
      )
    })

    it.each([
      ['a release that is still loading', 'rSummer', 'release', 'Add to release'],
      ['an agent bundle', 'agent-abc123', 'bundle', 'Add to bundle'],
    ] as const)('%s: the word before the chip matches the action', async (_, id, lead, action) => {
      mockUsePerspective.mockReturnValue(perspectiveState(id, id))

      await renderBanner({kind: 'create', perspective: 'release'})

      await waitFor(() => {
        const text = screen
          .getByTestId('document-not-in-variant-banner')
          .textContent?.replaceAll('\u00a0', ' ')
        expect(text).toContain(`the ${lead} ${id}`)
      })
      expect(screen.getByRole('button', {name: action})).toBeInTheDocument()
    })

    it('open release: names the release and offers a filled Add to release', async () => {
      mockUsePerspective.mockReturnValue(perspectiveState(titledRelease, 'rSummer'))

      await renderBanner({kind: 'create', perspective: 'release'})

      await expectBannerMessage(
        'This document has no version for the variant Alpha audience in the ASAP release Summer release yet.',
      )
      const button = screen.getByRole('button', {name: 'Add to release'})
      expect(button).toBeEnabled()
      expect(button).toHaveAttribute('data-mode', 'default')
      expect(screen.queryByRole('button', {name: 'Create variant'})).not.toBeInTheDocument()
    })

    it('open release: falls back to Untitled release', async () => {
      mockUsePerspective.mockReturnValue(perspectiveState(untitledRelease, 'rUntitled'))

      await renderBanner({kind: 'create', perspective: 'release'})

      await expectBannerMessage(
        'This document has no version for the variant Alpha audience in the ASAP release Untitled release yet.',
      )
    })

    it('scheduled release: offers Open release, not Create variant', async () => {
      mockUsePerspective.mockReturnValue(perspectiveState(scheduledRelease, 'rScheduled'))

      await renderBanner({kind: 'locked-release'})

      await expectBannerMessage(
        'The scheduled release Spring launch is locked. Unschedule it to add a version for the variant Alpha audience.',
      )
      expect(screen.queryByRole('button', {name: 'Create variant'})).not.toBeInTheDocument()
      await userEvent.click(screen.getByRole('button', {name: 'Open release'}))
      expect(navigateIntent).toHaveBeenCalledWith('release', {id: 'rScheduled'})
    })

    it('Published, variant has a draft: offers Switch to Drafts', async () => {
      mockUsePerspective.mockReturnValue(perspectiveState('published', 'published'))

      await renderBanner({kind: 'switch-to-drafts'})

      await expectBannerMessage(
        'This document has no published version for the variant Alpha audience yet. Its draft is in Drafts.',
      )
      await userEvent.click(screen.getByRole('button', {name: 'Switch to Drafts'}))
      expect(setPerspective).toHaveBeenCalledWith('drafts')
      expect(createVariantDocument).not.toHaveBeenCalled()
    })

    it('Published, variant has no draft: creates the draft, then switches to Drafts', async () => {
      mockUsePerspective.mockReturnValue(perspectiveState('published', 'published'))

      await renderBanner({kind: 'create-in-drafts'})

      await expectBannerMessage(
        'This document has no published version for the variant Alpha audience yet. Create one in Drafts to start editing.',
      )
      await userEvent.click(screen.getByRole('button', {name: 'Create variant'}))

      await waitFor(() => {
        expect(setPerspective).toHaveBeenCalledWith('drafts')
      })
      expect(createVariantDocument).toHaveBeenCalledWith({
        baseId: existingDocumentValue._id,
        ifBaseRevisionId: existingDocumentValue._rev,
        documentGroupId: DOCUMENT_ID,
        variant: variantAlphaAudience,
        selectedPerspective: 'drafts',
        location: 'not_in_variant_banner',
      })
    })

    it('Published, create fails: stays in Published', async () => {
      createVariantDocument.mockRejectedValueOnce(new Error('create failed'))
      mockUsePerspective.mockReturnValue(perspectiveState('published', 'published'))

      await renderBanner({kind: 'create-in-drafts'})
      await userEvent.click(await screen.findByRole('button', {name: 'Create variant'}))

      await waitFor(() => {
        expect(screen.getByText('Error adding document to variant')).toBeInTheDocument()
      })
      expect(setPerspective).not.toHaveBeenCalled()
    })

    it('Published without Drafts (live edit): creates the published variant in place', async () => {
      mockUseDocumentPane.mockReturnValue({
        documentId: DOCUMENT_ID,
        value: existingDocumentValue,
        schemaType: {liveEdit: true},
      } as unknown as ReturnType<typeof useDocumentPane>)
      mockUsePerspective.mockReturnValue(perspectiveState('published', 'published'))

      await renderBanner({kind: 'create', perspective: 'published'})

      await expectBannerMessage(
        'This document has no published version for the variant Alpha audience yet. Create one to start editing.',
      )
      await userEvent.click(screen.getByRole('button', {name: 'Create variant'}))

      await waitFor(() => {
        expect(createVariantDocument).toHaveBeenCalledWith(
          expect.objectContaining({selectedPerspective: 'published'}),
        )
      })
      expect(setPerspective).not.toHaveBeenCalled()
    })
  })

  describe('create variant action', () => {
    describe('waiting for the created version', () => {
      function WaitingBanner({shown}: {shown: boolean}) {
        const banner = useNotInVariantBanner(CREATE_IN_DRAFTS)
        // Another banner of higher priority shows instead when `shown` is false
        return shown ? <DocumentBannerView banner={banner} /> : null
      }

      async function createThenWait(shownAfterCreate: boolean) {
        vi.useFakeTimers({shouldAdvanceTime: true})
        onTestFinished(() => {
          vi.useRealTimers()
        })
        const user = userEvent.setup({advanceTimers: vi.advanceTimersByTime})
        const wrapper = await createTestProvider({
          resources: [structureUsEnglishLocaleBundle],
          config: {beta: {variants: {enabled: true}}},
        })
        const tree = (shown: boolean) => (
          <PaneRouterContext.Provider
            value={{params: {}, setParams} as unknown as PaneRouterContextValue}
          >
            <WaitingBanner shown={shown} />
          </PaneRouterContext.Provider>
        )
        const {rerender} = render(tree(true), {wrapper})

        await user.click(await screen.findByRole('button', {name: 'Create variant'}))
        await waitFor(() => {
          expect(screen.getByRole('button', {name: 'Create variant'})).toBeDisabled()
        })
        rerender(tree(shownAfterCreate))
        await act(async () => {
          vi.advanceTimersByTime(5000)
        })
      }

      it('shows the waiting toast while the banner stays on screen', async () => {
        await createThenWait(true)

        await waitFor(() => {
          expect(screen.getByText('Adding document to variant…')).toBeInTheDocument()
        })
      })

      it('stays busy while the document inventory opens and closes before the version arrives', async () => {
        const wrapper = await createTestProvider({
          resources: [structureUsEnglishLocaleBundle],
          config: {beta: {variants: {enabled: true}}},
        })
        const tree = (paneParams: Record<string, string>) => (
          <PaneRouterContext.Provider
            value={{params: paneParams, setParams} as unknown as PaneRouterContextValue}
          >
            <DocumentNotInVariantBanner bannerCase={CREATE_IN_DRAFTS} />
          </PaneRouterContext.Provider>
        )
        const {rerender} = render(tree({}), {wrapper})

        await userEvent.click(await screen.findByRole('button', {name: 'Create variant'}))
        await waitFor(() => {
          expect(screen.getByRole('button', {name: 'Create variant'})).toBeDisabled()
        })

        // The inventory opens: the banner yields its action, and its link waits too
        rerender(tree({inspect: DOCUMENT_GROUP_INSPECTOR_NAME}))
        expect(
          screen.getByRole('button', {name: 'Create it in the document inventory.'}),
        ).toBeDisabled()

        // The inventory closes before the created version arrives
        rerender(tree({}))
        expect(screen.getByRole('button', {name: 'Create variant'})).toBeDisabled()
      })

      it('drops the waiting toast once another banner takes over', async () => {
        await createThenWait(false)

        expect(screen.queryByText('Adding document to variant…')).not.toBeInTheDocument()
      })
    })

    it('starts with an enabled action again once the banner stops applying and comes back', async () => {
      function ToggledBanner({bannerCase}: {bannerCase: NotInVariantBannerCase | undefined}) {
        return <DocumentBannerView banner={useNotInVariantBanner(bannerCase)} />
      }
      const wrapper = await createTestProvider({
        resources: [structureUsEnglishLocaleBundle],
        config: {beta: {variants: {enabled: true}}},
      })
      const tree = (bannerCase: NotInVariantBannerCase | undefined) => (
        <PaneRouterContext.Provider
          value={{params: {}, setParams} as unknown as PaneRouterContextValue}
        >
          <ToggledBanner bannerCase={bannerCase} />
        </PaneRouterContext.Provider>
      )
      const {rerender} = render(tree(CREATE_IN_DRAFTS), {wrapper})

      await userEvent.click(await screen.findByRole('button', {name: 'Create variant'}))
      await waitFor(() => {
        expect(screen.getByRole('button', {name: 'Create variant'})).toBeDisabled()
      })

      // The variant's draft arrives: the banner no longer applies
      rerender(tree(undefined))
      expect(screen.queryByRole('button', {name: 'Create variant'})).not.toBeInTheDocument()

      // The draft goes again
      rerender(tree(CREATE_IN_DRAFTS))
      expect(screen.getByRole('button', {name: 'Create variant'})).toBeEnabled()
    })

    it('creates from the document value when the document does not exist yet', async () => {
      mockUseDocumentPane.mockReturnValue({
        documentId: DOCUMENT_ID,
        value: newDocumentValue,
      } as unknown as ReturnType<typeof useDocumentPane>)

      await renderBanner()

      await waitFor(() => {
        expect(screen.getByRole('button', {name: 'Create variant'})).toBeInTheDocument()
      })
      await userEvent.click(screen.getByRole('button', {name: 'Create variant'}))

      await waitFor(() => {
        expect(createVariantDocument).toHaveBeenCalledWith({
          document: {_type: 'article', title: 'New article'},
          documentGroupId: DOCUMENT_ID,
          variant: variantAlphaAudience,
          selectedPerspective: 'drafts',
          location: 'not_in_variant_banner',
        })
      })
    })

    it('creates from the pane document as base when the document exists', async () => {
      await renderBanner()

      await waitFor(() => {
        expect(screen.getByRole('button', {name: 'Create variant'})).toBeInTheDocument()
      })
      await userEvent.click(screen.getByRole('button', {name: 'Create variant'}))

      await waitFor(() => {
        expect(createVariantDocument).toHaveBeenCalledWith({
          baseId: existingDocumentValue._id,
          ifBaseRevisionId: existingDocumentValue._rev,
          documentGroupId: DOCUMENT_ID,
          variant: variantAlphaAudience,
          selectedPerspective: 'drafts',
          location: 'not_in_variant_banner',
        })
      })
    })

    it('creates live-edit drafts as published variants', async () => {
      mockUseDocumentPane.mockReturnValue({
        documentId: DOCUMENT_ID,
        value: existingDocumentValue,
        schemaType: {liveEdit: true},
      } as unknown as ReturnType<typeof useDocumentPane>)

      await renderBanner()

      await waitFor(() => {
        expect(screen.getByRole('button', {name: 'Create variant'})).toBeInTheDocument()
      })
      await userEvent.click(screen.getByRole('button', {name: 'Create variant'}))

      await waitFor(() => {
        expect(createVariantDocument).toHaveBeenCalledWith({
          baseId: existingDocumentValue._id,
          ifBaseRevisionId: existingDocumentValue._rev,
          documentGroupId: DOCUMENT_ID,
          variant: variantAlphaAudience,
          selectedPerspective: 'published',
          location: 'not_in_variant_banner',
        })
      })
    })

    it('prefers a drafts variant sibling as the create base when one exists', async () => {
      const siblingDraft = versionStub({
        _id: 'versions.alpha-scope.article-1',
        _rev: 'sibling-draft-rev',
        _system: {
          bundleId: 'drafts',
          variants: [{_ref: variantAlphaAudience._id, _key: 'k-123'}],
          group: {_ref: DOCUMENT_ID, _weak: true},
          scopeId: 'alpha-scope',
        },
      })

      mockUseDocumentVersions.mockReturnValue({
        data: [siblingDraft._id],
        versions: [siblingDraft],
        error: null,
        loading: false,
      })

      await renderBanner()

      await waitFor(() => {
        expect(screen.getByRole('button', {name: 'Create variant'})).toBeInTheDocument()
      })
      await userEvent.click(screen.getByRole('button', {name: 'Create variant'}))

      await waitFor(() => {
        expect(createVariantDocument).toHaveBeenCalledWith({
          baseId: siblingDraft._id,
          ifBaseRevisionId: siblingDraft._rev,
          documentGroupId: DOCUMENT_ID,
          variant: variantAlphaAudience,
          selectedPerspective: 'drafts',
          location: 'not_in_variant_banner',
        })
      })
    })

    it('passes the release perspective through when creating under a release', async () => {
      mockUsePerspective.mockReturnValue({
        selectedPerspective: titledRelease,
        selectedPerspectiveName: 'rSummer',
        selectedReleaseId: 'rSummer',
        perspectiveStack: ['rSummer', 'drafts'],
        excludedPerspectives: [],
        selectedVariantNames: ['alpha-audience'],
        selectedVariants: [variantAlphaAudience],
        // oxlint-disable-next-line typescript/no-deprecated
        selectedVariantName: 'alpha-audience',
        // oxlint-disable-next-line typescript/no-deprecated
        selectedVariant: variantAlphaAudience,
        bundle: 'rSummer',
      })

      await renderBanner({kind: 'create', perspective: 'release'})

      await waitFor(() => {
        expect(screen.getByRole('button', {name: 'Add to release'})).toBeInTheDocument()
      })
      await userEvent.click(screen.getByRole('button', {name: 'Add to release'}))

      await waitFor(() => {
        expect(createVariantDocument).toHaveBeenCalledWith({
          baseId: existingDocumentValue._id,
          ifBaseRevisionId: existingDocumentValue._rev,
          documentGroupId: DOCUMENT_ID,
          variant: variantAlphaAudience,
          selectedPerspective: titledRelease,
          location: 'not_in_variant_banner',
        })
      })
    })

    it('keeps the release perspective for live-edit creates under a release', async () => {
      mockUseDocumentPane.mockReturnValue({
        documentId: DOCUMENT_ID,
        value: existingDocumentValue,
        schemaType: {liveEdit: true},
      } as unknown as ReturnType<typeof useDocumentPane>)
      mockUsePerspective.mockReturnValue({
        selectedPerspective: titledRelease,
        selectedPerspectiveName: 'rSummer',
        selectedReleaseId: 'rSummer',
        perspectiveStack: ['rSummer', 'drafts'],
        excludedPerspectives: [],
        selectedVariantNames: ['alpha-audience'],
        selectedVariants: [variantAlphaAudience],
        // oxlint-disable-next-line typescript/no-deprecated
        selectedVariantName: 'alpha-audience',
        // oxlint-disable-next-line typescript/no-deprecated
        selectedVariant: variantAlphaAudience,
        bundle: 'rSummer',
      })

      await renderBanner({kind: 'create', perspective: 'release'})

      await waitFor(() => {
        expect(screen.getByRole('button', {name: 'Add to release'})).toBeInTheDocument()
      })
      await userEvent.click(screen.getByRole('button', {name: 'Add to release'}))

      await waitFor(() => {
        expect(createVariantDocument).toHaveBeenCalledWith({
          baseId: existingDocumentValue._id,
          ifBaseRevisionId: existingDocumentValue._rev,
          documentGroupId: DOCUMENT_ID,
          variant: variantAlphaAudience,
          selectedPerspective: titledRelease,
          location: 'not_in_variant_banner',
        })
      })
    })

    it('disables the action after a successful create', async () => {
      await renderBanner()

      await waitFor(() => {
        expect(screen.getByRole('button', {name: 'Create variant'})).toBeInTheDocument()
      })
      const button = screen.getByRole('button', {name: 'Create variant'})
      await userEvent.click(button)

      await waitFor(() => {
        expect(button).toBeDisabled()
      })
    })

    it('shows an error toast and re-enables the action when create fails', async () => {
      createVariantDocument.mockRejectedValueOnce(new Error('create failed'))

      await renderBanner()

      await waitFor(() => {
        expect(screen.getByRole('button', {name: 'Create variant'})).toBeInTheDocument()
      })
      const button = screen.getByRole('button', {name: 'Create variant'})
      await userEvent.click(button)

      await waitFor(() => {
        expect(screen.getByText('Error adding document to variant')).toBeInTheDocument()
      })
      expect(
        screen.getByText('An error occurred when adding document to the variant: create failed'),
      ).toBeInTheDocument()
      expect(button).not.toBeDisabled()
    })
  })

  describe('while the document inventory creates the variant', () => {
    const CREATE_IN_RELEASE: NotInVariantBannerCase = {kind: 'create', perspective: 'release'}
    const CREATING = {
      inspect: DOCUMENT_GROUP_INSPECTOR_NAME,
      [CREATE_VARIANT_PARAM]: variantAlphaAudience._id,
    }

    beforeEach(() => {
      mockUsePerspective.mockReturnValue(perspectiveState('drafts', undefined))
    })

    it('states what is missing, drops Create variant and points to the form in the document inventory', async () => {
      await renderBanner(CREATE_IN_DRAFTS, CREATING)

      await expectBannerMessage(
        'This document has no draft for the variant Alpha audience yet. Finish creating it in the document inventory.',
      )
      expect(screen.getByTestId('document-not-in-variant-banner-hand-off')).toBeInTheDocument()
      expect(screen.queryByRole('button', {name: 'Create variant'})).not.toBeInTheDocument()
      expect(screen.queryByRole('button', {name: /document inventory/})).not.toBeInTheDocument()
    })

    it('offers the link again when the form is for another variant', async () => {
      await renderBanner(CREATE_IN_DRAFTS, {
        ...CREATING,
        [CREATE_VARIANT_PARAM]: '_.variants.another-variant',
      })

      await expectBannerMessage(
        'This document has no draft for the variant Alpha audience yet. Create it in the document inventory.',
      )
      expect(
        screen.queryByTestId('document-not-in-variant-banner-hand-off'),
      ).not.toBeInTheDocument()
    })

    it('in an open release, keeps Add to release, enabled, as the filled button', async () => {
      mockUsePerspective.mockReturnValue(perspectiveState(titledRelease, 'rSummer'))
      for (const params of [CREATING, {inspect: DOCUMENT_GROUP_INSPECTOR_NAME}]) {
        const {unmount} = await renderBanner(CREATE_IN_RELEASE, params)

        await expectBannerMessage(
          'This document has no version for the variant Alpha audience in the ASAP release Summer release yet.',
        )
        const button = screen.getByRole('button', {name: 'Add to release'})
        expect(button).toBeEnabled()
        // Add to release is the view's one filled button; the inventory's Create variant steps down
        expect(button).toHaveAttribute('data-mode', 'default')
        expect(
          screen.queryByTestId('document-not-in-variant-banner-hand-off'),
        ).not.toBeInTheDocument()
        expect(
          screen.queryByRole('button', {name: 'Create it in the document inventory.'}),
        ).not.toBeInTheDocument()
        unmount()
      }
    })

    it('with the inventory open, ends its sentence with a link into the inventory instead of the filled button', async () => {
      await renderBanner(CREATE_IN_DRAFTS, {inspect: DOCUMENT_GROUP_INSPECTOR_NAME})

      await expectBannerMessage(
        'This document has no draft for the variant Alpha audience yet. Create it in the document inventory.',
      )
      expect(screen.queryByRole('button', {name: 'Create variant'})).not.toBeInTheDocument()
      const link = screen.getByRole('button', {name: 'Create it in the document inventory.'})
      expect(link.tagName).toBe('BUTTON')
      expect(
        screen.queryByTestId('document-not-in-variant-banner-hand-off'),
      ).not.toBeInTheDocument()
    })

    it('the link opens the Create variant form for the variant, from the keyboard too', async () => {
      const user = userEvent.setup()
      const params = {inspect: DOCUMENT_GROUP_INSPECTOR_NAME, view: 'editor'}
      await renderBanner(CREATE_IN_DRAFTS, params)

      await user.tab()
      expect(
        screen.getByRole('button', {name: 'Create it in the document inventory.'}),
      ).toHaveFocus()
      await user.keyboard('{Enter}')

      expect(setParams).toHaveBeenCalledTimes(1)
      expect(setParams).toHaveBeenCalledWith({
        ...params,
        [CREATE_VARIANT_PARAM]: variantAlphaAudience._id,
      })
      expect(createVariantDocument).not.toHaveBeenCalled()
    })

    it('in Published, the link replaces the create in Drafts action', async () => {
      mockUsePerspective.mockReturnValue(perspectiveState('published', 'published'))
      await renderBanner({kind: 'create-in-drafts'}, {inspect: DOCUMENT_GROUP_INSPECTOR_NAME})

      await expectBannerMessage(
        'This document has no published version for the variant Alpha audience yet. Create it in the document inventory.',
      )
      expect(screen.queryByRole('button', {name: 'Create variant'})).not.toBeInTheDocument()
    })

    it('keeps the filled Create variant while the document inventory is closed, even with the param', async () => {
      await renderBanner(CREATE_IN_DRAFTS, {[CREATE_VARIANT_PARAM]: variantAlphaAudience._id})

      expect(screen.getByRole('button', {name: 'Create variant'})).toBeInTheDocument()
      expect(
        screen.queryByTestId('document-not-in-variant-banner-hand-off'),
      ).not.toBeInTheDocument()
      expect(
        screen.queryByRole('button', {name: 'Create it in the document inventory.'}),
      ).not.toBeInTheDocument()
    })

    it('keeps actions that do not create, such as Open release', async () => {
      mockUsePerspective.mockReturnValue(perspectiveState(scheduledRelease, 'rScheduled'))
      await renderBanner({kind: 'locked-release'}, CREATING)

      expect(screen.getByRole('button', {name: 'Open release'})).toBeInTheDocument()
      expect(
        screen.queryByRole('button', {name: 'Create it in the document inventory.'}),
      ).not.toBeInTheDocument()
      expect(
        screen.queryByTestId('document-not-in-variant-banner-hand-off'),
      ).not.toBeInTheDocument()
    })
  })
})
