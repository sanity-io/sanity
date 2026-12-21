import {act, renderHook} from '@testing-library/react'
import {type DocumentActionProps} from 'sanity'
import {route, RouterProvider} from 'sanity/router'
import {beforeAll, beforeEach, describe, expect, it, type Mock, vi} from 'vitest'

import {createTestProvider} from '../../../../../test/testUtils/TestProvider'
import {useDocumentOperation} from '../../../../core/hooks/useDocumentOperation'
import {type OperationOutcome} from '../../../../core/store/document/document-pair/operations/types'
import {promiseWithResolvers} from '../../../../core/util/promiseWithResolvers'
import {useDocumentEditor} from '../../../hooks/useDocumentEditor'
import {documentEditorUsEnglishLocaleBundle} from '../../../i18n'
import {useHistoryRestoreAction} from '../HistoryRestoreAction'

vi.mock('../../../../core/hooks/useDocumentOperation', () => ({useDocumentOperation: vi.fn()}))
vi.mock('../../../hooks/useDocumentEditor', () => ({useDocumentEditor: vi.fn()}))

const PROPS: DocumentActionProps = {
  id: 'author-1',
  type: 'author',
  transactionSyncLock: {enabled: false},
  draft: null,
  published: null,
  version: null,
  liveEdit: false,
  liveEditSchemaType: false,
  ready: true,
  release: undefined,
  scopeId: undefined,
  revision: 'revision-1',
  initialValueResolved: true,
  // oxlint-disable-next-line no-deprecated -- required field of DocumentActionProps
  onComplete: () => undefined,
}

const router = route.create('/test', [route.intents('/intent')])
const onNavigate = vi.fn()

let TestProvider: React.ComponentType<{children: React.ReactNode}>
let executeAsync: Mock

beforeAll(async () => {
  TestProvider = await createTestProvider({resources: [documentEditorUsEnglishLocaleBundle]})
})

function Wrapper({children}: {children: React.ReactNode}) {
  return (
    <TestProvider>
      <RouterProvider onNavigate={onNavigate} router={router} state={{}}>
        {children}
      </RouterProvider>
    </TestProvider>
  )
}

/** Confirms the restore, and returns a function that ends it. */
function confirmRestore() {
  const {promise, resolve} = promiseWithResolvers<OperationOutcome>()
  executeAsync.mockReturnValue(promise)
  const {result} = renderHook(() => useHistoryRestoreAction(PROPS), {wrapper: Wrapper})

  act(() => {
    result.current?.onHandle?.()
  })
  act(() => {
    const dialog = result.current?.dialog
    if (dialog && dialog.type === 'confirm') dialog.onConfirm()
  })

  return {
    result,
    endRestore: (outcome: OperationOutcome) => act(async () => resolve(outcome)),
  }
}

describe('useHistoryRestoreAction', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    executeAsync = vi.fn()
    vi.mocked(useDocumentOperation).mockReturnValue({
      restore: {disabled: false, execute: vi.fn(), executeAsync},
    } as Partial<ReturnType<typeof useDocumentOperation>> as ReturnType<
      typeof useDocumentOperation
    >)
    vi.mocked(useDocumentEditor).mockReturnValue({
      revisionNotFound: false,
      targetDocumentState: {
        status: 'ready',
        targetDocument: undefined,
        scopeId: undefined,
        variant: undefined,
        siblings: {published: undefined, draft: undefined, version: undefined},
      },
    } as ReturnType<typeof useDocumentEditor>)
  })

  it('leaves the revision once it is restored', async () => {
    const {result, endRestore} = confirmRestore()

    expect(executeAsync).toHaveBeenCalledExactlyOnceWith('revision-1')
    expect(result.current).toMatchObject({disabled: true, dialog: null})
    expect(onNavigate).not.toHaveBeenCalled()

    await endRestore({type: 'success'})
    expect(onNavigate).toHaveBeenCalledExactlyOnceWith(
      expect.objectContaining({path: '/test/intent/edit/id=author-1;type=author/'}),
    )
  })

  it.each<OperationOutcome>([
    {type: 'error', error: new Error('The request failed')},
    {type: 'cancelled'},
  ])('stays on the revision, ready to be used again, when it ends as $type', async (outcome) => {
    const {result, endRestore} = confirmRestore()
    expect(result.current?.disabled).toBe(true)

    await endRestore(outcome)
    expect(result.current?.disabled).toBe(false)
    expect(onNavigate).not.toHaveBeenCalled()
  })
})
