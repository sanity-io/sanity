import {act, render, screen, waitFor} from '@testing-library/react'
import {userEvent} from '@testing-library/user-event'
import {useState} from 'react'
import {firstValueFrom, NEVER, Subject} from 'rxjs'
import {type ReleaseDocument, usePerspective} from 'sanity'
import {route, RouterProvider} from 'sanity/router'
import {beforeEach, describe, expect, it, type Mock, vi} from 'vitest'

import {createMockSanityClientAsClient} from '../../../../../../../test/mocks/mockSanityClient'
import {createTestProvider} from '../../../../../../../test/testUtils/TestProvider'
import {useActiveReleases} from '../../../../../../core/releases/store/useActiveReleases'
import {useReleasesIds} from '../../../../../../core/releases/store/useReleasesIds'
import {LATEST} from '../../../../../../core/releases/util/const'
import {structureUsEnglishLocaleBundle} from '../../../../../i18n'
import {useDocumentPane} from '../../../useDocumentPane'
import {useArchivedSelectedReleaseBanner, useDeletedDocumentBanner} from '../DeletedDocumentBanners'
import {DocumentBannerView} from '../DocumentBanner'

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
vi.mock('../../../../../../core/releases/store/useReleasesIds', async (importOriginal) => ({
  ...(await importOriginal()),
  useReleasesIds: vi.fn(),
}))
vi.mock('../../../../../../core/releases/store/useActiveReleases', async (importOriginal) => ({
  ...(await importOriginal()),
  useActiveReleases: vi.fn(),
}))
vi.mock('../../../../../../core/releases/store/useArchivedReleases', async (importOriginal) => ({
  ...(await importOriginal()),
  useArchivedReleases: vi.fn(),
}))

const mockUseDocumentPane = useDocumentPane as Mock<typeof useDocumentPane>
const mockUseReleasesIds = useReleasesIds as Mock<typeof useReleasesIds>
const mockUseActiveReleases = useActiveReleases as Mock<typeof useActiveReleases>
const mockUsePerspective = usePerspective as Mock<typeof usePerspective>

/** The pane values both banners read besides the ones each test sets. */
const PANE: Partial<ReturnType<typeof useDocumentPane>> = {
  ready: true,
  views: [],
  activeViewId: null,
  isPermissionsLoading: false,
  editState: null,
}

function DeletedDocumentBanners() {
  const deleted = useDeletedDocumentBanner()
  const archived = useArchivedSelectedReleaseBanner()
  return <DocumentBannerView banner={deleted ?? archived} />
}

const renderTest = async () => {
  const wrapper = await createTestProvider({resources: [structureUsEnglishLocaleBundle]})

  return render(<DeletedDocumentBanners />, {wrapper})
}

describe('DeletedDocumentBanners', () => {
  it('does not show either banner when document is not deleted', async () => {
    mockUsePerspective.mockReturnValue({selectedPerspective: {_id: 'test'}} as ReturnType<
      typeof usePerspective
    >)
    mockUseActiveReleases.mockReturnValue({
      data: [],
      byId: new Map(),
      dispatch: vi.fn(),
      loading: false,
    })
    mockUseReleasesIds.mockReturnValue({
      releasesIds: [],
    })
    mockUseDocumentPane.mockReturnValue({
      ...PANE,
      isDeleted: false,
      isDeleting: false,
      documentId: 'test',
    } as ReturnType<typeof useDocumentPane>)

    await renderTest()
    expect(screen.queryByTestId('deleted-document-banner')).toBeNull()
    expect(screen.queryByTestId('deleted-release-banner')).toBeNull()
  })

  it('prefers to show release deleted banner when document was in a release', async () => {
    const mockReleaseDocument = {
      _id: '_.releases.rtest',
      _type: 'system.release',
      state: 'archived',
    } as ReleaseDocument
    mockUsePerspective.mockReturnValue({selectedPerspective: mockReleaseDocument} as ReturnType<
      typeof usePerspective
    >)
    mockUseActiveReleases.mockReturnValue({
      data: [mockReleaseDocument],
      byId: new Map([[mockReleaseDocument._id, mockReleaseDocument]]),
      dispatch: vi.fn(),
      loading: false,
    })
    mockUseReleasesIds.mockReturnValue({
      releasesIds: [mockReleaseDocument._id],
    })
    mockUseDocumentPane.mockReturnValue({
      ...PANE,
      documentId: 'foo',
      isDeleted: true,
      isDeleting: false,
    } as ReturnType<typeof useDocumentPane>)

    await renderTest()

    const fallbackBanner = screen.queryByTestId('deleted-document-banner')
    const bundleBanner = screen.queryByTestId('deleted-release-banner')
    expect(fallbackBanner).toBeNull()
    expect(bundleBanner).toBeInTheDocument()
    expect(bundleBanner).toHaveTextContent("The 'Untitled release' release has been archived.")
  })

  it('shows the fallback document deleted banner when document was not in a release', async () => {
    const mockBundleDocument: ReleaseDocument = {_id: 'test', state: 'archived'} as ReleaseDocument

    mockUsePerspective.mockReturnValue({
      selectedPerspective: LATEST,
    } as unknown as ReturnType<typeof usePerspective>)

    mockUseActiveReleases.mockReturnValue({
      data: [mockBundleDocument],
      byId: new Map([[mockBundleDocument._id, mockBundleDocument]]),
      dispatch: vi.fn(),
      loading: false,
    })

    mockUseReleasesIds.mockReturnValue({
      releasesIds: [mockBundleDocument._id],
    })

    mockUseDocumentPane.mockReturnValue({
      ...PANE,
      isDeleted: true,
      isDeleting: false,
      documentId: 'test-document',
    } as ReturnType<typeof useDocumentPane>)

    await renderTest()

    await waitFor(() => {
      expect(screen.getByTestId('deleted-document-banner')).toBeInTheDocument()
    })
    expect(screen.queryByTestId('deleted-release-banner')).toBeNull()
  })

  it('shows the deleted document banner while the permissions load', async () => {
    mockUsePerspective.mockReturnValue({
      selectedPerspective: 'drafts',
    } as ReturnType<typeof usePerspective>)
    mockUseDocumentPane.mockReturnValue({
      ...PANE,
      isPermissionsLoading: true,
      isDeleted: true,
      isDeleting: false,
      documentId: 'test-document',
    } as ReturnType<typeof useDocumentPane>)

    await renderTest()

    await waitFor(() => {
      expect(screen.getByTestId('deleted-document-banner')).toBeInTheDocument()
    })
  })
})

describe('restoring the most recent revision', () => {
  const router = route.create('/', [route.intents('/intent')])
  const onNavigate = vi.fn()

  beforeEach(() => {
    onNavigate.mockClear()
    mockUsePerspective.mockReturnValue({
      selectedPerspective: 'drafts',
    } as ReturnType<typeof usePerspective>)
  })

  /**
   * Stands in for the structure tool: resolving an intent that no open pane handles, as for a
   * singleton, unmounts the document pane.
   */
  function StructureTool() {
    const [isPaneOpen, setPaneOpen] = useState(true)
    return (
      <RouterProvider
        router={router}
        state={{}}
        onNavigate={(options) => {
          onNavigate(options.path)
          setPaneOpen(false)
        }}
      >
        {isPaneOpen && <DeletedDocumentBanners />}
      </RouterProvider>
    )
  }

  /** Renders the banner of a deleted document, with the request for its last revision pending. */
  async function renderDeletedDocument(documentId: string, options?: {isLoading: boolean}) {
    const revision = new Subject<{documents: {_id: string; _type: string}[]}>()
    const client = createMockSanityClientAsClient({
      requests: {
        [`/data/history/mock-data-set/documents/${documentId},drafts.${documentId}?lastRevision=true`]:
          firstValueFrom(revision),
      },
    })
    const sendAction = vi.spyOn(client.observable, 'action')
    if (options?.isLoading) {
      vi.spyOn(client.observable, 'getDocuments').mockReturnValue(NEVER)
    }

    mockUseDocumentPane.mockReturnValue({
      ...PANE,
      isDeleted: true,
      isDeleting: false,
      documentId,
      documentType: 'settings',
    } as ReturnType<typeof useDocumentPane>)

    const wrapper = await createTestProvider({
      client,
      config: {
        schema: {
          types: [{name: 'settings', type: 'document', fields: [{name: 'title', type: 'string'}]}],
        },
      },
      resources: [structureUsEnglishLocaleBundle],
    })
    render(<StructureTool />, {wrapper})

    return {
      button: screen.getByRole('button', {name: 'Restore most recent revision'}),
      revision,
      sendAction,
    }
  }

  it('cannot restore before the document has loaded', async () => {
    const {button} = await renderDeletedDocument('loading', {isLoading: true})

    expect(button).toBeDisabled()
  })

  it('restores the document when resolving the intent unmounts the document pane', async () => {
    const {button, revision, sendAction} = await renderDeletedDocument('restored')
    await waitFor(() => expect(button).toBeEnabled())
    await userEvent.click(button)

    await act(async () => revision.next({documents: [{_id: 'drafts.restored', _type: 'settings'}]}))

    await waitFor(() =>
      expect(sendAction.mock.calls.flatMap(([actions]) => actions)).toContainEqual(
        expect.objectContaining({
          actionType: 'sanity.action.document.replaceDraft',
          publishedId: 'restored',
        }),
      ),
    )
    await waitFor(() =>
      expect(onNavigate).toHaveBeenCalledExactlyOnceWith(
        expect.stringContaining('/intent/edit/id=restored;type=settings'),
      ),
    )
  })

  it('stays on the deleted document when the restore fails, so that it can be retried', async () => {
    const {button, revision, sendAction} = await renderDeletedDocument('failed')
    await waitFor(() => expect(button).toBeEnabled())
    await userEvent.click(button)
    expect(button).toBeDisabled()

    await act(async () => revision.error(new Error('Failed to load the revision')))

    await waitFor(() => expect(button).toBeEnabled())
    expect(sendAction).not.toHaveBeenCalled()
    expect(onNavigate).not.toHaveBeenCalled()
  })
})
