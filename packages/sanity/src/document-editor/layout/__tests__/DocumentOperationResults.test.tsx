import {act, render, screen} from '@testing-library/react'
import {useSyncObservable} from 'react-rx'
import {Subject} from 'rxjs'
import {usePerspective} from 'sanity'
import {beforeEach, describe, expect, it, type Mock, vi} from 'vitest'

import {createTestProvider} from '../../../../test/testUtils/TestProvider'
import {useDocumentOperationEvent} from '../../../core/hooks/useDocumentOperationEvent'
import {perspectiveContextValueMock} from '../../../core/perspective/__mocks__/usePerspective.mock'
import {useSetPerspective} from '../../../core/perspective/useSetPerspective'
import {useDocumentEditor} from '../../hooks/useDocumentEditor'
import {useDocumentEditorInfo} from '../../hooks/useDocumentEditorInfo'
import {useDocumentTitle} from '../../hooks/useDocumentTitle'
import {usePaneRouter} from '../../hooks/usePaneRouter'
import {documentEditorUsEnglishLocaleBundle} from '../../i18n'
import {DocumentOperationResults} from '../DocumentOperationResults'

vi.mock('sanity', async (importOriginal) => ({
  ...(await importOriginal()),
  usePerspective: vi.fn(),
}))
vi.mock('../../../core/hooks/useDocumentOperationEvent')
vi.mock('../../../core/perspective/useSetPerspective', async (importOriginal) => ({
  ...(await importOriginal()),
  useSetPerspective: vi.fn(),
}))
vi.mock('../../hooks/useDocumentTitle')
vi.mock('../../hooks/usePaneRouter')
vi.mock('../../hooks/useDocumentEditor')
vi.mock('../../hooks/useDocumentEditorInfo')

type OperationEvent = NonNullable<ReturnType<typeof useDocumentOperationEvent>>
type Perspective = Partial<ReturnType<typeof usePerspective>>

const mockUseDocumentOperationEvent = useDocumentOperationEvent as Mock<
  typeof useDocumentOperationEvent
>
const mockUsePerspective = usePerspective as Mock<typeof usePerspective>
const mockUseSetPerspective = useSetPerspective as Mock<typeof useSetPerspective>
const mockUsePaneRouter = usePaneRouter as Mock<() => Partial<ReturnType<typeof usePaneRouter>>>
const mockUseDocumentEditor = useDocumentEditor as Mock<
  () => Partial<ReturnType<typeof useDocumentEditor>>
>
const mockUseDocumentEditorInfo = useDocumentEditorInfo as Mock<
  () => Partial<ReturnType<typeof useDocumentEditorInfo>>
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
    config: {document: {drafts: {enabled: draftsEnabled}}},
    resources: [documentEditorUsEnglishLocaleBundle],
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
    mockUseDocumentEditor.mockReturnValue({value: {_id: 'book-1', _type: 'book'}})
    mockUseDocumentEditorInfo.mockReturnValue({documentId: 'book-1', documentType: 'book'})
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
})
