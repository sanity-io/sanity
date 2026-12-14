import {render, screen} from '@testing-library/react'
import {type HTMLProps} from 'react'
import {type ReleaseDocument, type ReleaseId, usePerspective} from 'sanity'
import {SingleDocReleaseContext} from 'sanity/_singletons'
import {type IntentLinkProps} from 'sanity/router'
import {
  beforeEach,
  describe,
  expect,
  it,
  type Mock,
  type Mocked,
  type MockedFunction,
  vi,
} from 'vitest'

import {createTestProvider} from '../../../../../../../../test/testUtils/TestProvider'
import {useFilteredReleases} from '../../../../../../../core/hooks/useFilteredReleases'
import {useDocumentVersions} from '../../../../../../../core/releases/hooks/useDocumentVersions'
import {useActiveReleases} from '../../../../../../../core/releases/store/useActiveReleases'
import {getDraftId, getVersionId} from '../../../../../../../core/util/draftUtils'
import {isDisabled} from '../../../../__tests__/isDisabled'
import {
  type DocumentPaneContextValue,
  type DocumentPaneInfoContextValue,
} from '../../../../DocumentPaneContext'
import {useDocumentPane} from '../../../../useDocumentPane'
import {useDocumentPaneInfo} from '../../../../useDocumentPaneInfo'
import {DocumentPerspectiveList} from '../DocumentPerspectiveList'

vi.mock('sanity', async (importOriginal) => ({
  ...(await importOriginal()),
  usePerspective: vi.fn(),
  SANITY_VERSION: '0.0.0',
}))

vi.mock('../../../../../../../core/releases/hooks/useOnlyHasVersions', async (importOriginal) => ({
  ...(await importOriginal()),
  useOnlyHasVersions: vi.fn().mockReturnValue(false),
}))

vi.mock('../../../../../../../core/releases/hooks/useDocumentVersions', async (importOriginal) => ({
  ...(await importOriginal()),
  useDocumentVersions: vi.fn().mockReturnValue({
    data: [],
    error: null,
    loading: true,
    versions: [],
  }),
}))
vi.mock('../../../../../../../core/hooks/useFilteredReleases', async (importOriginal) => ({
  ...(await importOriginal()),
  useFilteredReleases: vi.fn(),
}))
vi.mock('../../../../../../../core/releases/store/useActiveReleases', async (importOriginal) => ({
  ...(await importOriginal()),
  useActiveReleases: vi.fn().mockReturnValue({data: [], byId: new Map(), loading: false}),
}))
vi.mock('../../../../../../../core/variants/store/useAllVariants', async (importOriginal) => ({
  ...(await importOriginal()),
  useAllVariants: vi.fn().mockReturnValue({
    data: [],
    byId: new Map(),
    loading: false,
  }),
}))
vi.mock('../../../../../../../core/perspective/useSetVariant', async (importOriginal) => ({
  ...(await importOriginal()),
  useSetVariant: vi.fn().mockReturnValue(vi.fn()),
}))
vi.mock('../../../../../../../core/releases/store/useArchivedReleases', async (importOriginal) => ({
  ...(await importOriginal()),
  useArchivedReleases: vi.fn().mockReturnValue({data: [], loading: false}),
}))

vi.mock('sanity/router', () => {
  return {
    useRouter: vi.fn().mockReturnValue({
      stickyParams: {},
    }),
    route: {
      create: vi.fn(),
      intents: vi.fn(),
    },
    IntentLink(props: IntentLinkProps & HTMLProps<HTMLAnchorElement>) {
      const {params = {}, intent, ...rest} = props
      const stringParams = params
        ? Object.entries(params)
            .map(([key, value]) => `${key}=${value}`)
            .join('&')
        : ''

      return <a {...rest} href={`/intent/${intent}/${stringParams}`} />
    },
  }
})

vi.mock('../../../../useDocumentPane')
vi.mock('../../../../useDocumentPaneInfo')

const mockUseDocumentPane = useDocumentPane as MockedFunction<
  () => Partial<DocumentPaneContextValue>
>
const mockUseDocumentPaneInfo = useDocumentPaneInfo as MockedFunction<
  () => Partial<DocumentPaneInfoContextValue>
>
const mockUseActiveReleases = useActiveReleases as Mock<typeof useActiveReleases>

const mockUseFilteredReleases = useFilteredReleases as Mock<typeof useFilteredReleases>
const mockUsePerspective = usePerspective as Mock<typeof usePerspective>
const mockUseDocumentVersions = useDocumentVersions as Mock<typeof useDocumentVersions>

const mockCurrent: ReleaseDocument = {
  _updatedAt: '2024-07-12T10:39:32Z',
  _id: '_.releases.rSpringDrop',
  name: 'rSpringDrop',
  _type: 'system.release',
  _rev: 'r123',
  metadata: {
    description: 'What a spring drop, allergies galore 🌸',
    releaseType: 'asap',
    title: 'Spring Drop',
  },
  _createdAt: '2024-07-02T11:37:51Z',
  state: 'scheduled',
}

const getTestProvider = async ({liveEdit}: {liveEdit?: boolean} = {}) => {
  const BaseWrapper = await createTestProvider({
    config: {
      schema: {
        types: [
          {
            type: 'document',
            name: 'testAuthor',
            liveEdit,
            fields: [{name: 'title', type: 'string'}],
          },
        ],
      },
    },
  })

  // Wrap with SingleDocReleaseContext.Provider
  return function Wrapper({children}: {children: React.ReactNode}) {
    return (
      <BaseWrapper>
        <SingleDocReleaseContext.Provider value={{onSetScheduledDraftPerspective: vi.fn()}}>
          {children}
        </SingleDocReleaseContext.Provider>
      </BaseWrapper>
    )
  }
}

// @ts-expect-error -- pre-existing, fix later
const usePerspectiveMockValue: Mocked<ReturnType<typeof usePerspective>> = {
  selectedPerspectiveName: undefined,
  selectedReleaseId: undefined,
  selectedPerspective: 'drafts',
  perspectiveStack: [],
  excludedPerspectives: [],
} as const

const getPaneMock = ({
  isCreatingDocument,
  displayedVersion = 'draft',
  editStateDocuments,
  displayed,
  selectedReleaseId,
  selectedPerspectiveName,
}: {
  isCreatingDocument?: boolean
  displayedVersion?: ReleaseId | 'published' | 'draft'
  editStateDocuments?: Array<'draft' | 'published' | 'version'>
  displayed?: Record<string, unknown>
  selectedReleaseId?: ReleaseId
  selectedPerspectiveName?: 'published' | ReleaseId
} = {}) => {
  const publishedId = 'foo'
  const editStateDocument = {
    _id: publishedId,
    _type: 'testAuthor',
    _createdAt: '2023-01-01T00:00:00Z',
    _updatedAt: '2023-01-01T00:00:00Z',
    _rev: 'r1',
    name: 'John Doe',
  }
  return {
    documentType: 'testAuthor',
    documentId: publishedId,
    selectedReleaseId,
    selectedPerspectiveName,
    editState: {
      id: publishedId,
      type: 'testAuthor',
      transactionSyncLock: {enabled: false},
      liveEdit: false,
      ready: true,

      published: editStateDocuments?.includes('published') ? editStateDocument : null,
      draft: editStateDocuments?.includes('draft') ? editStateDocument : null,
      version: editStateDocuments?.includes('version') ? editStateDocument : null,

      liveEditSchemaType: false,
      release: displayedVersion.startsWith('r') ? displayedVersion : undefined,
    },
    displayed: displayed
      ? displayed
      : {
          _id:
            displayedVersion === 'published'
              ? publishedId
              : displayedVersion === 'draft'
                ? getDraftId(publishedId)
                : getVersionId(publishedId, displayedVersion),
          _type: 'testAuthor',
          _createdAt: isCreatingDocument ? undefined : '2023-01-01T00:00:00Z',
        },
  }
}

describe('DocumentPerspectiveList', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mockUseDocumentPaneInfo.mockReturnValue({
      documentType: 'testAuthor',
      documentId: 'foo',
    })
    mockUsePerspective.mockReturnValue(usePerspectiveMockValue)
    mockUseActiveReleases.mockReturnValue({
      loading: false,
      data: [mockCurrent],
      byId: new Map([[mockCurrent._id, mockCurrent]]),
      dispatch: vi.fn(),
    })

    mockUseDocumentVersions.mockReturnValue({
      loading: false,
      data: [],
      versions: [],
    })

    mockUseFilteredReleases.mockReturnValue({
      currentReleases: [mockCurrent],
      notCurrentReleases: [],
      inCreation: null,
    })

    global.HTMLElement.prototype.scrollIntoView = vi.fn()
    Element.prototype.scroll = vi.fn()
  })
  describe('enabled chips', () => {
    it('should render "Published" and "Draft" chips when it has no other version', async () => {
      // @ts-expect-error -- pre-existing, fix later
      mockUseDocumentPane.mockReturnValue(getPaneMock())
      const wrapper = await getTestProvider()
      render(<DocumentPerspectiveList />, {wrapper})
      expect(screen.getByRole('button', {name: 'Published'})).toBeInTheDocument()
      expect(screen.getByRole('button', {name: 'Draft'})).toBeInTheDocument()
    })

    it('should render the release chip when it has a release version', async () => {
      // @ts-expect-error -- pre-existing, fix later
      mockUseDocumentPane.mockReturnValue(getPaneMock())

      const wrapper = await getTestProvider()
      render(<DocumentPerspectiveList />, {wrapper})
      expect(screen.getByRole('button', {name: 'Published'})).toBeInTheDocument()
      expect(screen.getByRole('button', {name: 'Draft'})).toBeInTheDocument()
      expect(screen.getByRole('button', {name: 'Spring Drop'})).toBeInTheDocument()
    })
    it('should render the release chip when it is creating a release version and user is in that release', async () => {
      mockUseDocumentPane.mockReturnValue(
        // @ts-expect-error -- pre-existing, fix later
        getPaneMock({isCreatingDocument: true, displayedVersion: 'rSpringDrop'}),
      )
      // no document versions are available, but the user is creating this document, so we want to show the chip anyways.

      mockUseDocumentVersions.mockReturnValue({
        loading: false,
        data: [],
        versions: [],
      })

      mockUseFilteredReleases.mockReturnValue({
        currentReleases: [mockCurrent],
        notCurrentReleases: [],
        inCreation: null,
      })

      // the selected perspective is the release perspective
      mockUsePerspective.mockReturnValue({
        ...usePerspectiveMockValue,
        selectedReleaseId: 'rSpringDrop',
        selectedPerspectiveName: 'rSpringDrop',
      })

      const wrapper = await getTestProvider()
      render(<DocumentPerspectiveList />, {wrapper})
      expect(screen.getByRole('button', {name: 'Published'})).toBeInTheDocument()
      expect(screen.getByRole('button', {name: 'Draft'})).toBeInTheDocument()
      expect(screen.getByRole('button', {name: 'Spring Drop'})).toBeInTheDocument()
    })
  })

  describe('disabled chips', () => {
    beforeEach(() => {
      mockUseFilteredReleases.mockReturnValue({
        currentReleases: [],
        notCurrentReleases: [],
        inCreation: null,
      })
    })

    it('should disable the "Published" chip when there is no published document and not live edit, draft should be enabled', async () => {
      // @ts-expect-error -- pre-existing, fix later
      mockUseDocumentPane.mockReturnValue(getPaneMock())

      const wrapper = await getTestProvider()
      render(<DocumentPerspectiveList />, {wrapper})

      expect(isDisabled(screen.getByRole('button', {name: 'Published'}))).toBe(true)
      expect(isDisabled(screen.getByRole('button', {name: 'Draft'}))).toBe(false)
    })

    it('should enable the "Published" chip when there is no published document and IS live edit, draft should be disabled', async () => {
      mockUseDocumentPane.mockReturnValue(
        // @ts-expect-error -- pre-existing, fix later
        getPaneMock({
          displayedVersion: 'published',
          editStateDocuments: ['published'],
        }),
      )
      mockUsePerspective.mockReturnValue({
        ...usePerspectiveMockValue,
        selectedPerspectiveName: 'published',
      })
      const wrapper = await getTestProvider({liveEdit: true})

      render(<DocumentPerspectiveList />, {wrapper})

      expect(isDisabled(screen.getByRole('button', {name: 'Published'}))).toBe(false)
      expect(isDisabled(screen.getByRole('button', {name: 'Draft'}))).toBe(true)
    })

    it('should enable the "Published" chip when the document is "liveEdit" and published exists', async () => {
      // @ts-expect-error -- pre-existing, fix later
      mockUseDocumentPane.mockReturnValue(getPaneMock({editStateDocuments: ['published']}))
      const wrapper = await getTestProvider({liveEdit: true})
      render(<DocumentPerspectiveList />, {wrapper})

      expect(isDisabled(screen.getByRole('button', {name: 'Published'}))).toBe(false)
    })

    it('should disable the "Draft" chip when the document only has one version, no pinned version', async () => {
      mockUseDocumentPane.mockReturnValue(
        // @ts-expect-error -- pre-existing, fix later
        getPaneMock({
          editStateDocuments: [],
          displayedVersion: 'rSpringDrop',
          isCreatingDocument: true,
        }),
      )

      mockUsePerspective.mockReturnValue({
        ...usePerspectiveMockValue,
        selectedPerspectiveName: undefined,
      })
      mockUseDocumentVersions.mockReturnValue({
        loading: false,
        data: ['versions.foo.xyz'],
        versions: [],
      })
      mockUseFilteredReleases.mockReturnValue({
        currentReleases: [mockCurrent],
        notCurrentReleases: [],
        inCreation: null,
      })

      const wrapper = await getTestProvider({liveEdit: false})
      render(<DocumentPerspectiveList />, {wrapper})

      expect(isDisabled(screen.getByRole('button', {name: 'Draft'}))).toBe(true)
    })
  })

  describe('selected chips', () => {
    it('the draft is selected when the document displayed is a draft', async () => {
      mockUseDocumentPane.mockReturnValue(
        // @ts-expect-error -- pre-existing, fix later
        getPaneMock({editStateDocuments: ['draft'], displayedVersion: 'draft'}),
      )
      const wrapper = await getTestProvider()
      render(<DocumentPerspectiveList />, {wrapper})
      expect(screen.getByRole('button', {name: 'Draft'})).toHaveAttribute('data-selected')
      expect(isDisabled(screen.getByRole('button', {name: 'Published'}))).toBe(true)
    })

    it('the draft is selected when the perspective is null, even if draft is missing', async () => {
      mockUseDocumentPane.mockReturnValue(
        // @ts-expect-error -- pre-existing, fix later
        getPaneMock({editStateDocuments: ['published'], displayedVersion: 'published'}),
      )
      const wrapper = await getTestProvider()
      render(<DocumentPerspectiveList />, {wrapper})
      expect(screen.getByRole('button', {name: 'Draft'})).toHaveAttribute('data-selected')
      // Publish is enabled, users should be able to navigate to the published document
      expect(isDisabled(screen.getByRole('button', {name: 'Published'}))).toBe(false)
    })
    it('when there is no draft (new document)', async () => {
      mockUseDocumentPane.mockReturnValue(
        // @ts-expect-error -- pre-existing, fix later
        getPaneMock({editStateDocuments: [], displayedVersion: 'published'}),
      )
      const wrapper = await getTestProvider()
      render(<DocumentPerspectiveList />, {wrapper})
      expect(screen.getByRole('button', {name: 'Draft'})).toHaveAttribute('data-selected')
      expect(isDisabled(screen.getByRole('button', {name: 'Published'}))).toBe(true)
    })
  })

  describe('editState and perspectives permutations', () => {
    describe('liveEditDocument', () => {
      it('no draft and no published - perspective is undefined', async () => {
        mockUseDocumentPane.mockReturnValue(
          // @ts-expect-error -- pre-existing, fix later
          getPaneMock({
            editStateDocuments: [],
            displayedVersion: 'published',
            isCreatingDocument: true,
          }),
        )
        const wrapper = await getTestProvider({liveEdit: true})
        render(<DocumentPerspectiveList />, {wrapper})
        const draftChip = screen.getByRole('button', {name: 'Draft'})
        const publishedChip = screen.getByRole('button', {name: 'Published'})
        // draft is not selected and disabled, the document is live edit and draft doesn't exist.
        expect(draftChip).not.toHaveAttribute('data-selected')
        expect(isDisabled(draftChip)).toBe(true)
        // Published is selected because the user is creating a live edit document
        expect(isDisabled(publishedChip)).toBe(false)
        expect(publishedChip).toHaveAttribute('data-selected')
      })
      it('no draft and no published - perspective is published', async () => {
        mockUseDocumentPane.mockReturnValue(
          // @ts-expect-error -- pre-existing, fix later
          getPaneMock({
            editStateDocuments: [],
            displayedVersion: 'published',
            isCreatingDocument: true,
          }),
        )
        mockUsePerspective.mockReturnValue({
          ...usePerspectiveMockValue,
          selectedPerspectiveName: 'published',
        })
        const wrapper = await getTestProvider({liveEdit: true})
        render(<DocumentPerspectiveList />, {wrapper})
        const draftChip = screen.getByRole('button', {name: 'Draft'})
        const publishedChip = screen.getByRole('button', {name: 'Published'})
        // draft is not selected and disabled, the document is live edit and draft doesn't exist.
        expect(draftChip).not.toHaveAttribute('data-selected')
        expect(isDisabled(draftChip)).toBe(true)
        // Published is selected because the user is creating a live edit document
        expect(isDisabled(publishedChip)).toBe(false)
        expect(publishedChip).toHaveAttribute('data-selected')
      })
      it('no draft and no published - perspective is version', async () => {
        mockUseDocumentPane.mockReturnValue(
          // @ts-expect-error -- pre-existing, fix later
          getPaneMock({
            editStateDocuments: [],
            displayedVersion: 'rSpringDrop',
            isCreatingDocument: true,
            selectedReleaseId: 'rSpringDrop',
            selectedPerspectiveName: 'rSpringDrop',
          }),
        )
        mockUsePerspective.mockReturnValue({
          ...usePerspectiveMockValue,
          selectedPerspectiveName: 'rSpringDrop',
          selectedReleaseId: 'rSpringDrop',
        })
        const wrapper = await getTestProvider({liveEdit: true})
        render(<DocumentPerspectiveList />, {wrapper})
        // Perspective is published and the user is creating a live edit document, so the draft chip should be disabled
        expect(isDisabled(screen.getByRole('button', {name: 'Draft'}))).toBe(true)
        expect(isDisabled(screen.getByRole('button', {name: 'Published'}))).toBe(true)
        expect(screen.getByRole('button', {name: 'Spring Drop'})).toHaveAttribute('data-selected')
      })
      it('draft and no published - perspective is undefined', async () => {
        // @ts-expect-error -- pre-existing, fix later
        mockUseDocumentPane.mockReturnValue(getPaneMock({editStateDocuments: ['draft']}))
        const wrapper = await getTestProvider({liveEdit: true})
        render(<DocumentPerspectiveList />, {wrapper})
        expect(screen.getByRole('button', {name: 'Draft'})).toHaveAttribute('data-selected')
        expect(isDisabled(screen.getByRole('button', {name: 'Published'}))).toBe(false)
      })
      it('draft and published - perspective is undefined', async () => {
        mockUseDocumentPane.mockReturnValue(
          // @ts-expect-error -- pre-existing, fix later
          getPaneMock({editStateDocuments: ['draft', 'published']}),
        )
        const wrapper = await getTestProvider({liveEdit: true})
        render(<DocumentPerspectiveList />, {wrapper})
        expect(screen.getByRole('button', {name: 'Draft'})).toHaveAttribute('data-selected')
        expect(isDisabled(screen.getByRole('button', {name: 'Published'}))).toBe(false)
      })
    })
    describe('not liveEditDocument', () => {
      it('no draft and no published - perspective is undefined', async () => {
        mockUseDocumentPane.mockReturnValue(
          // @ts-expect-error -- pre-existing, fix later
          getPaneMock({
            editStateDocuments: [],
            displayedVersion: 'published',
            isCreatingDocument: true,
          }),
        )
        const wrapper = await getTestProvider({liveEdit: false})
        render(<DocumentPerspectiveList />, {wrapper})
        expect(screen.getByRole('button', {name: 'Draft'})).toHaveAttribute('data-selected')
        expect(isDisabled(screen.getByRole('button', {name: 'Published'}))).toBe(true)
      })
      it('draft and no published - perspective is undefined', async () => {
        mockUseDocumentPane.mockReturnValue(
          // @ts-expect-error -- pre-existing, fix later
          getPaneMock({
            editStateDocuments: ['draft'],
            displayedVersion: 'draft',
          }),
        )
        const wrapper = await getTestProvider({liveEdit: false})
        render(<DocumentPerspectiveList />, {wrapper})
        expect(screen.getByRole('button', {name: 'Draft'})).toHaveAttribute('data-selected')
        expect(isDisabled(screen.getByRole('button', {name: 'Published'}))).toBe(true)
      })
      it('no draft and published - perspective is undefined', async () => {
        mockUseDocumentPane.mockReturnValue(
          // @ts-expect-error -- pre-existing, fix later
          getPaneMock({
            editStateDocuments: ['published'],
            displayedVersion: 'published',
          }),
        )
        const wrapper = await getTestProvider({liveEdit: false})
        render(<DocumentPerspectiveList />, {wrapper})
        expect(screen.getByRole('button', {name: 'Draft'})).toHaveAttribute('data-selected')
        expect(isDisabled(screen.getByRole('button', {name: 'Published'}))).toBe(false)
      })
      it('draft and published - perspective is undefined', async () => {
        mockUseDocumentPane.mockReturnValue(
          // @ts-expect-error -- pre-existing, fix later
          getPaneMock({
            editStateDocuments: ['published', 'draft'],
            displayedVersion: 'published',
          }),
        )
        const wrapper = await getTestProvider({liveEdit: false})
        render(<DocumentPerspectiveList />, {wrapper})
        expect(screen.getByRole('button', {name: 'Draft'})).toHaveAttribute('data-selected')
        expect(isDisabled(screen.getByRole('button', {name: 'Published'}))).toBe(false)
      })
      it('no draft, no published and no version - perspective is version', async () => {
        mockUseDocumentPane.mockReturnValue(
          // @ts-expect-error -- pre-existing, fix later
          getPaneMock({
            editStateDocuments: [],
            displayedVersion: 'rSpringDrop',
            isCreatingDocument: true,
            selectedReleaseId: 'rSpringDrop',
            selectedPerspectiveName: 'rSpringDrop',
          }),
        )
        mockUsePerspective.mockReturnValue({
          ...usePerspectiveMockValue,
          selectedPerspectiveName: 'rSpringDrop',
          selectedReleaseId: 'rSpringDrop',
        })
        mockUseDocumentVersions.mockReturnValue({
          loading: false,
          data: ['versions.rSpringDrop.foo'],
          versions: [],
        })

        mockUseFilteredReleases.mockReturnValue({
          currentReleases: [mockCurrent],
          notCurrentReleases: [],
          inCreation: null,
        })
        const wrapper = await getTestProvider({liveEdit: false})
        render(<DocumentPerspectiveList />, {wrapper})
        expect(isDisabled(screen.getByRole('button', {name: 'Draft'}))).toBe(true)
        expect(isDisabled(screen.getByRole('button', {name: 'Published'}))).toBe(true)
        expect(screen.getByRole('button', {name: 'Spring Drop'})).toHaveAttribute('data-selected')
      })
      it('draft, no published and no version - perspective is version', async () => {
        mockUseDocumentPane.mockReturnValue(
          // @ts-expect-error -- pre-existing, fix later
          getPaneMock({
            editStateDocuments: ['draft'],
            displayedVersion: 'draft',
            isCreatingDocument: false,
          }),
        )
        mockUsePerspective.mockReturnValue({
          ...usePerspectiveMockValue,
          selectedPerspectiveName: 'rSpringDrop',
          selectedReleaseId: 'rSpringDrop',
        })

        mockUseDocumentVersions.mockReturnValue({
          loading: false,
          data: [],
          versions: [],
        })

        mockUseFilteredReleases.mockReturnValue({
          currentReleases: [mockCurrent],
          notCurrentReleases: [],
          inCreation: null,
        })
        const wrapper = await getTestProvider({liveEdit: false})
        render(<DocumentPerspectiveList />, {wrapper})
        expect(isDisabled(screen.getByRole('button', {name: 'Draft'}))).toBe(false)
        expect(isDisabled(screen.getByRole('button', {name: 'Published'}))).toBe(true)
      })
      it('no draft, published and no version - perspective is version', async () => {
        mockUseDocumentPane.mockReturnValue(
          // @ts-expect-error -- pre-existing, fix later
          getPaneMock({
            editStateDocuments: ['published'],
            displayedVersion: 'rSpringDrop',
            isCreatingDocument: true,
            selectedReleaseId: 'rSpringDrop',
            selectedPerspectiveName: 'rSpringDrop',
          }),
        )
        mockUsePerspective.mockReturnValue({
          ...usePerspectiveMockValue,
          selectedPerspectiveName: 'rSpringDrop',
          selectedReleaseId: 'rSpringDrop',
        })

        mockUseFilteredReleases.mockReturnValue({
          currentReleases: [mockCurrent],
          notCurrentReleases: [],
          inCreation: null,
        })
        const wrapper = await getTestProvider({liveEdit: false})
        render(<DocumentPerspectiveList />, {wrapper})
        expect(isDisabled(screen.getByRole('button', {name: 'Draft'}))).toBe(true)
        expect(isDisabled(screen.getByRole('button', {name: 'Published'}))).toBe(false)
        expect(screen.getByRole('button', {name: 'Spring Drop'})).toHaveAttribute('data-selected')
      })
      it('no draft, published and version - perspective is version', async () => {
        mockUseDocumentPane.mockReturnValue(
          // @ts-expect-error -- pre-existing, fix later
          getPaneMock({
            editStateDocuments: ['published', 'version'],
            displayedVersion: 'rSpringDrop',
          }),
        )
        mockUsePerspective.mockReturnValue({
          ...usePerspectiveMockValue,
          selectedPerspectiveName: 'rSpringDrop',
          selectedReleaseId: 'rSpringDrop',
        })
        const wrapper = await getTestProvider({liveEdit: false})
        render(<DocumentPerspectiveList />, {wrapper})
        expect(isDisabled(screen.getByRole('button', {name: 'Draft'}))).toBe(false)
        expect(isDisabled(screen.getByRole('button', {name: 'Published'}))).toBe(false)
        expect(screen.getByRole('button', {name: 'Spring Drop'})).toHaveAttribute('data-selected')
      })
      it('draft, no published and version - perspective is version', async () => {
        mockUseDocumentPane.mockReturnValue(
          // @ts-expect-error -- pre-existing, fix later
          getPaneMock({
            editStateDocuments: ['draft', 'version'],
            displayedVersion: 'rSpringDrop',
          }),
        )
        mockUsePerspective.mockReturnValue({
          ...usePerspectiveMockValue,
          selectedPerspectiveName: 'rSpringDrop',
          selectedReleaseId: 'rSpringDrop',
        })
        const wrapper = await getTestProvider({liveEdit: false})
        render(<DocumentPerspectiveList />, {wrapper})
        expect(isDisabled(screen.getByRole('button', {name: 'Draft'}))).toBe(false)
        expect(isDisabled(screen.getByRole('button', {name: 'Published'}))).toBe(true)
        expect(screen.getByRole('button', {name: 'Spring Drop'})).toHaveAttribute('data-selected')
      })
    })
  })
})
