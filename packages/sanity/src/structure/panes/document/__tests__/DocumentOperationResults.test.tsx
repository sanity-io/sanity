import {ClientError} from '@sanity/client'
import {act, render, screen} from '@testing-library/react'
import {useSyncObservable} from 'react-rx'
import {Subject} from 'rxjs'
import {usePerspective} from 'sanity'
import {beforeEach, describe, expect, it, type Mock, vi} from 'vitest'

import {createTestProvider} from '../../../../../test/testUtils/TestProvider'
import {useDocumentOperationEvent} from '../../../../core/hooks/useDocumentOperationEvent'
import {useSetPerspective} from '../../../../core/perspective/useSetPerspective'
import {perspectiveContextValueMock} from '../../../__mocks__/usePerspective.mock'
import {usePaneRouter} from '../../../components/paneRouter/usePaneRouter'
import {structureUsEnglishLocaleBundle} from '../../../i18n'
import {DocumentOperationResults} from '../DocumentOperationResults'
import {useDocumentPane} from '../useDocumentPane'
import {useDocumentPaneInfo} from '../useDocumentPaneInfo'
import {useDocumentTitle} from '../useDocumentTitle'

vi.mock('sanity', async (importOriginal) => ({
  ...(await importOriginal()),
  usePerspective: vi.fn(),
}))
vi.mock('../../../../core/hooks/useDocumentOperationEvent')
vi.mock('../../../../core/perspective/useSetPerspective', async (importOriginal) => ({
  ...(await importOriginal()),
  useSetPerspective: vi.fn(),
}))
vi.mock('../../../components/paneRouter/usePaneRouter')
vi.mock('../useDocumentPane')
vi.mock('../useDocumentPaneInfo')
vi.mock('../useDocumentTitle')

type OperationEvent = NonNullable<ReturnType<typeof useDocumentOperationEvent>>
type Perspective = Partial<ReturnType<typeof usePerspective>>

const mockUseDocumentOperationEvent = useDocumentOperationEvent as Mock<
  typeof useDocumentOperationEvent
>
const mockUsePerspective = usePerspective as Mock<typeof usePerspective>
const mockUseSetPerspective = useSetPerspective as Mock<typeof useSetPerspective>
const mockUsePaneRouter = usePaneRouter as Mock<() => Partial<ReturnType<typeof usePaneRouter>>>
const mockUseDocumentPane = useDocumentPane as Mock<
  () => Partial<ReturnType<typeof useDocumentPane>>
>
const mockUseDocumentPaneInfo = useDocumentPaneInfo as Mock<
  () => Partial<ReturnType<typeof useDocumentPaneInfo>>
>
const mockUseDocumentTitle = useDocumentTitle as Mock<typeof useDocumentTitle>

const setPerspective = vi.fn()
const operationEvents$ = new Subject<OperationEvent>()

const PUBLISHED: Perspective = {
  selectedPerspectiveName: 'published',
  selectedPerspective: 'published',
}
const idPair = {publishedId: 'book-1', draftId: 'drafts.book-1'}

function success(op: OperationEvent['op']): OperationEvent {
  return {type: 'success', op, id: 'book-1', idPair}
}

async function emitOperation(
  event: OperationEvent,
  {perspective, draftsEnabled = true}: {perspective: Perspective; draftsEnabled?: boolean},
) {
  mockUsePerspective.mockReturnValue({...perspectiveContextValueMock, ...perspective})
  const wrapper = await createTestProvider({
    config: {projectId: 'example-project', document: {drafts: {enabled: draftsEnabled}}},
    resources: [structureUsEnglishLocaleBundle],
  })
  render(<DocumentOperationResults />, {wrapper})
  act(() => operationEvents$.next(event))
}

describe('DocumentOperationResults', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mockUseDocumentOperationEvent.mockImplementation(() =>
      useSyncObservable(operationEvents$, undefined),
    )
    mockUseSetPerspective.mockReturnValue(setPerspective)
    mockUsePaneRouter.mockReturnValue({closeCurrentAndAfter: vi.fn()})
    mockUseDocumentPane.mockReturnValue({value: {_id: 'book-1', _type: 'book'}})
    mockUseDocumentPaneInfo.mockReturnValue({documentId: 'book-1', documentType: 'book'})
    mockUseDocumentTitle.mockReturnValue({title: 'My book'})
  })

  it('shows the draft after unpublishing in the published perspective', async () => {
    await emitOperation(success('unpublish'), {perspective: PUBLISHED})

    expect(await screen.findByText(/was unpublished/)).toBeInTheDocument()
    expect(setPerspective).toHaveBeenCalledExactlyOnceWith('drafts')
  })

  it('stays in the published perspective when unpublishing fails', async () => {
    await emitOperation(
      {type: 'error', op: 'unpublish', id: 'book-1', idPair, error: new Error('nope')},
      {perspective: PUBLISHED},
    )

    expect(await screen.findByText(/error occurred/)).toBeInTheDocument()
    expect(setPerspective).not.toHaveBeenCalled()
  })

  it('shows the reason an unpublish was refused once', async () => {
    const reason =
      'Document "book-1" cannot be deleted as there are references to it from "shelf-1"'
    const error = new ClientError({
      body: {
        error: {
          type: 'mutationError',
          description: `Mutation failed: ${reason}`,
          items: [
            {index: 0, error: {type: 'documentHasExistingReferencesError', description: reason}},
          ],
        },
      },
      statusCode: 409,
      headers: {},
      url: 'https://abc.api.sanity.io/v2025-02-19/data/actions/test',
      method: 'POST',
    })

    await emitOperation(
      {type: 'error', op: 'unpublish', id: 'book-1', idPair, error},
      {perspective: PUBLISHED},
    )

    const details = await screen.findByText(/Mutation failed/)
    expect(details.textContent?.split(reason)).toHaveLength(2)
  })

  it('stays in the published perspective after other operations', async () => {
    await emitOperation(success('publish'), {perspective: PUBLISHED})

    expect(await screen.findByText(/was published/)).toBeInTheDocument()
    expect(setPerspective).not.toHaveBeenCalled()
  })

  it('stays in the release when the document is set to be unpublished with it', async () => {
    await emitOperation(success('unpublish'), {
      perspective: {selectedPerspectiveName: 'rABC', selectedReleaseId: 'rABC'},
    })

    expect(await screen.findByText(/will be unpublished/)).toBeInTheDocument()
    expect(setPerspective).not.toHaveBeenCalled()
  })

  it('stays in the published perspective when drafts are disabled', async () => {
    await emitOperation(success('unpublish'), {perspective: PUBLISHED, draftsEnabled: false})

    expect(await screen.findByText(/was unpublished/)).toBeInTheDocument()
    expect(setPerspective).not.toHaveBeenCalled()
  })

  it.each([
    [402, 'datasetReadOnlyError', 'commit', 'Private dataset is read-only'],
    [409, 'projectContentFrozenError', 'publish', 'Dataset writes are temporarily paused'],
  ] as const)('shows an expanded error toast for %i %s', async (statusCode, code, op, title) => {
    await emitOperation(
      {
        type: 'error',
        op,
        id: 'book-1',
        idPair,
        error: new ClientError({
          body: {error: code},
          headers: {},
          method: 'POST',
          statusCode,
          statusMessage: 'Write blocked',
          url: 'https://example.test/mutate',
        }),
      },
      {perspective: PUBLISHED},
    )

    expect(await screen.findByText(title)).toBeInTheDocument()
    expect(screen.getByText(/You can still read content\./)).toBeInTheDocument()
    expect(screen.queryByText('Details')).not.toBeInTheDocument()
    if (statusCode === 402) {
      expect(screen.getByRole('link', {name: 'Manage datasets'})).toHaveAttribute(
        'href',
        'https://www.sanity.io/manage/project/example-project/datasets',
      )
      expect(screen.getByText(/upgrade your plan or make the dataset public/)).toBeInTheDocument()
    } else {
      expect(screen.getByText(/Contact Sanity Support/)).toBeInTheDocument()
      expect(screen.queryByRole('link')).toBeNull()
    }
  })
})
