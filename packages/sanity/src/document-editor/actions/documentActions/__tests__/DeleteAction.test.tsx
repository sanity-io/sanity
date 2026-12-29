import {render, screen} from '@testing-library/react'
import {userEvent} from '@testing-library/user-event'
import {type DocumentActionProps} from 'sanity'
import {beforeAll, beforeEach, describe, expect, it, type Mock, vi} from 'vitest'

import {createTestProvider} from '../../../../../test/testUtils/TestProvider'
import {useDocumentOperation} from '../../../../core/hooks/useDocumentOperation'
import {type OperationOutcome} from '../../../../core/store/document/document-pair/operations/types'
import {useDocumentPairPermissions} from '../../../../core/store/grants/documentPairPermissions'
import {promiseWithResolvers} from '../../../../core/util/promiseWithResolvers'
import {useDocumentEditor} from '../../../hooks/useDocumentEditor'
import {type DocumentEditorHost} from '../../../host'
import {documentEditorUsEnglishLocaleBundle} from '../../../i18n'
import {type ConfirmDeleteDialogProps} from '../../confirmDeleteDialog/ConfirmDeleteDialog'
import {useDeleteAction} from '../DeleteAction'

vi.mock('../../../../core/hooks/useDocumentOperation', () => ({useDocumentOperation: vi.fn()}))
vi.mock('../../../../core/store/grants/documentPairPermissions', () => ({
  useDocumentPairPermissions: vi.fn(),
}))
vi.mock('../../../hooks/useDocumentEditor', () => ({useDocumentEditor: vi.fn()}))
vi.mock('../../confirmDeleteDialog', () => ({
  ConfirmDeleteDialog: ({onConfirm}: ConfirmDeleteDialogProps) => (
    <button
      onClick={() =>
        onConfirm(['drafts.author-1'], {
          totalReferenceCount: 3,
          internalReferenceCount: 2,
          crossDatasetReferenceCount: 1,
        })
      }
    >
      Confirm
    </button>
  ),
}))

const telemetry = vi.hoisted(() => ({log: vi.fn()}))
vi.mock('@sanity/telemetry/react', () => ({useTelemetry: () => telemetry}))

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
  revision: undefined,
  initialValueResolved: true,
  // oxlint-disable-next-line no-deprecated -- required field of DocumentActionProps
  onComplete: () => undefined,
}

/** Shows the action and its dialog, as the action menu of a document does. */
function DeleteAction() {
  const action = useDeleteAction(PROPS)
  return (
    <>
      <button disabled={action?.disabled} onClick={action?.onHandle}>
        {action?.label}
      </button>
      {action?.dialog && action.dialog.type === 'custom' && action.dialog.component}
    </>
  )
}

let wrapper: React.ComponentType<{children: React.ReactNode}>
let executeAsync: Mock

beforeAll(async () => {
  wrapper = await createTestProvider({resources: [documentEditorUsEnglishLocaleBundle]})
})

describe('useDeleteAction', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    executeAsync = vi.fn()
    vi.mocked(useDocumentOperation).mockReturnValue({
      delete: {disabled: false, execute: vi.fn(), executeAsync},
    } as Partial<ReturnType<typeof useDocumentOperation>> as ReturnType<
      typeof useDocumentOperation
    >)
    vi.mocked(useDocumentPairPermissions).mockReturnValue([{granted: true, reason: ''}, false])
    vi.mocked(useDocumentEditor).mockReturnValue({
      host: {
        components: {DocumentPreview: () => null} as Partial<
          DocumentEditorHost['components']
        > as DocumentEditorHost['components'],
      } as DocumentEditorHost,
      targetDocumentState: {
        status: 'ready',
        targetDocument: undefined,
        scopeId: undefined,
        variant: undefined,
        siblings: {published: undefined, draft: undefined, version: undefined},
      },
    } as ReturnType<typeof useDocumentEditor>)
  })

  it.each<{outcome: OperationOutcome; stages: string[]}>([
    {outcome: {type: 'success'}, stages: ['confirmed', 'deleted']},
    {
      outcome: {type: 'error', error: new Error('The request failed')},
      stages: ['confirmed', 'failed'],
    },
    {outcome: {type: 'cancelled'}, stages: ['confirmed']},
  ])(
    'is disabled until the delete ends, and logs $stages when that is as $outcome.type',
    async ({outcome, stages}) => {
      const {promise, resolve} = promiseWithResolvers<OperationOutcome>()
      executeAsync.mockReturnValue(promise)
      render(<DeleteAction />, {wrapper})

      await userEvent.click(await screen.findByRole('button', {name: 'Delete'}))
      await userEvent.click(screen.getByRole('button', {name: 'Confirm'}))

      expect(executeAsync).toHaveBeenCalledExactlyOnceWith(['drafts.author-1'])
      expect(screen.getByRole('button', {name: 'Deleting…'})).toBeDisabled()

      resolve(outcome)

      expect(await screen.findByRole('button', {name: 'Delete'})).toBeEnabled()
      expect(
        telemetry.log.mock.calls.filter(([event]) => event.name === 'Document Deleted'),
      ).toEqual(
        stages.map((stage) => [
          expect.anything(),
          {
            documentId: 'author-1',
            referenceCount: 3,
            internalReferenceCount: 2,
            crossDatasetReferenceCount: 1,
            stage,
          },
        ]),
      )
    },
  )
})
