import {act, render, screen} from '@testing-library/react'
import {userEvent} from '@testing-library/user-event'
import {Subject} from 'rxjs'
import {route, RouterProvider} from 'sanity/router'
import {beforeEach, describe, expect, it, type Mock, vi} from 'vitest'

import {createTestProvider} from '../../../../../../../test/testUtils/TestProvider'
import {useDocumentOperation} from '../../../../../../core/hooks/useDocumentOperation'
import type * as DatastoresModule from '../../../../../../core/store/datastores'
import {
  type OperationError,
  type OperationSuccess,
} from '../../../../../../core/store/document/document-pair/operationEvents'
import {type OperationsAPI} from '../../../../../../core/store/document/document-pair/operations/types'
import {structureUsEnglishLocaleBundle} from '../../../../../i18n'
import {useDocumentPane} from '../../../useDocumentPane'
import {useDeletedDocumentBanner} from '../DeletedDocumentBanners'
import {DocumentBannerView} from '../DocumentBanner'

vi.mock('../../../useDocumentPane', () => ({
  useDocumentPane: vi.fn(),
}))

vi.mock('../../../../../../core/hooks/useDocumentOperation', () => ({
  useDocumentOperation: vi.fn(),
}))

let operationEvents$: Subject<OperationSuccess | OperationError>

vi.mock('../../../../../../core/store/datastores', async (importOriginal) => {
  const actual = await importOriginal<typeof DatastoresModule>()
  return {
    ...actual,
    useDocumentStore: () => {
      const store = actual.useDocumentStore()
      return {
        ...store,
        pair: {...store.pair, operationEvents: () => operationEvents$.asObservable()},
      }
    },
  }
})

const mockUseDocumentPane = useDocumentPane as Mock<typeof useDocumentPane>
const mockUseDocumentOperation = useDocumentOperation as Mock<typeof useDocumentOperation>

const ID = 'settings'
const EVENT = {id: ID, idPair: {draftId: `drafts.${ID}`, publishedId: ID}}

const testRouter = route.create('/test', [route.intents('/intent')])

function DeletedDocumentBanner() {
  return <DocumentBannerView banner={useDeletedDocumentBanner()} />
}

describe('restoring a deleted document', () => {
  const execute = vi.fn()
  const onNavigate = vi.fn()

  beforeEach(() => {
    vi.clearAllMocks()
    operationEvents$ = new Subject()
    mockUseDocumentOperation.mockReturnValue({
      restore: {disabled: false, execute},
    } as Partial<OperationsAPI> as OperationsAPI)
    mockUseDocumentPane.mockReturnValue({
      ready: true,
      views: [],
      activeViewId: null,
      isPermissionsLoading: false,
      editState: null,
      isDeleted: true,
      isDeleting: false,
      documentId: ID,
      documentType: 'settings',
    } as Partial<ReturnType<typeof useDocumentPane>> as ReturnType<typeof useDocumentPane>)
  })

  const clickRestore = async () => {
    const TestProvider = await createTestProvider({resources: [structureUsEnglishLocaleBundle]})
    const result = render(
      <TestProvider>
        <RouterProvider onNavigate={onNavigate} router={testRouter} state={{}}>
          <DeletedDocumentBanner />
        </RouterProvider>
      </TestProvider>,
    )
    await userEvent.click(screen.getByRole('button', {name: 'Restore most recent revision'}))
    return result
  }

  const emit = (event: OperationSuccess | OperationError) =>
    act(async () => operationEvents$.next(event))

  it('navigates to the document only once it is restored', async () => {
    await clickRestore()

    expect(execute).toHaveBeenCalledExactlyOnceWith('lastRevision')
    expect(onNavigate).not.toHaveBeenCalled()

    await emit({...EVENT, type: 'success', op: 'patch'})
    expect(onNavigate).not.toHaveBeenCalled()

    await emit({...EVENT, type: 'success', op: 'restore'})
    expect(onNavigate).toHaveBeenCalledTimes(1)
    expect(onNavigate.mock.calls[0][0].path).toContain(`/intent/edit/id=${ID};type=settings`)
  })

  it('navigates when the banner is gone before the restore is reported', async () => {
    const {unmount} = await clickRestore()
    unmount()

    await emit({...EVENT, type: 'success', op: 'restore'})
    expect(onNavigate).toHaveBeenCalledTimes(1)
  })

  it('stays on the deleted document when the restore fails', async () => {
    await clickRestore()

    await emit({...EVENT, type: 'error', op: 'restore', error: new Error('failed')})
    expect(onNavigate).not.toHaveBeenCalled()
    expect(screen.getByTestId('deleted-document-banner')).toBeInTheDocument()
  })
})
