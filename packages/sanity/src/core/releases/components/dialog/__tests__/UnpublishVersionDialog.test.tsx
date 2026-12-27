import {defineType} from '@sanity/types'
import {act, render, screen} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import {beforeEach, describe, expect, it, vi} from 'vitest'

import {createTestProvider} from '../../../../../../test/testUtils/TestProvider'
import {defineConfig} from '../../../../config/defineConfig'
import {useDocumentOperation} from '../../../../hooks/useDocumentOperation'
import {type OperationOutcome} from '../../../../store/document/document-pair/operations/types'
import {promiseWithResolvers} from '../../../../util/promiseWithResolvers'
import {UnpublishVersionDialog} from '../UnpublishVersionDialog'

const {toastPush} = vi.hoisted(() => ({toastPush: vi.fn()}))

vi.mock('@sanity/ui/toast', async (importOriginal) => ({
  ...(await importOriginal()),
  useToast: vi.fn(() => ({push: toastPush})),
}))

vi.mock('../../../../hooks/useDocumentOperation', () => ({
  useDocumentOperation: vi.fn(),
}))

vi.mock('../../../store/useActiveReleases', () => ({
  useActiveReleases: vi.fn(() => ({data: []})),
}))

vi.mock('../../../store/useArchivedReleases', () => ({
  useArchivedReleases: vi.fn(() => ({data: []})),
}))

vi.mock('../../../../preview/components/Preview', () => ({
  Preview: () => null,
}))

vi.mock('../../../../preview/useValuePreview', () => ({
  useValuePreview: vi.fn(() => ({value: {title: 'Test document'}})),
}))

const config = defineConfig({
  projectId: 'test',
  dataset: 'test',
  schema: {
    types: [
      defineType({
        name: 'testDoc',
        type: 'document',
        fields: [{name: 'title', type: 'string'}],
      }),
    ],
  },
})

const VERSION_ID = 'versions.rSummer.my-doc'
const CONFIRM = 'unpublish-dialog.action.unpublish'
const unpublishExecute = vi.fn<() => Promise<OperationOutcome>>()

function mockUnpublishOperation(disabled: false | 'ALREADY_UNPUBLISHED' = false) {
  vi.mocked(useDocumentOperation).mockReturnValue({
    unpublish: {disabled, executeAsync: unpublishExecute},
  } as unknown as ReturnType<typeof useDocumentOperation>)
}

/** Confirms the dialog, and returns a function that ends the unpublish this starts. */
async function confirmUnpublish() {
  const {promise, resolve} = promiseWithResolvers<OperationOutcome>()
  unpublishExecute.mockReturnValue(promise)
  await userEvent.click(screen.getByRole('button', {name: CONFIRM}))
  return (outcome: OperationOutcome) => act(async () => resolve(outcome))
}

async function renderDialog(
  props: {
    documentVersionId?: string
    onClose?: () => void
    showCompletionToasts?: boolean
  } = {},
) {
  const wrapper = await createTestProvider({config})
  return render(
    <UnpublishVersionDialog
      onClose={props.onClose ?? vi.fn()}
      documentVersionId={props.documentVersionId ?? VERSION_ID}
      documentType="testDoc"
      showCompletionToasts={props.showCompletionToasts}
    />,
    {wrapper},
  )
}

beforeEach(() => {
  toastPush.mockClear()
  unpublishExecute.mockClear()
  vi.mocked(useDocumentOperation).mockReset()
  mockUnpublishOperation()
})

describe('UnpublishVersionDialog', () => {
  it('uses the release encoded in the version id as the operation target', async () => {
    await renderDialog()

    expect(useDocumentOperation).toHaveBeenCalledWith('my-doc', 'testDoc', 'rSummer')
  })

  it('does not execute and disables confirm when the operation is disabled', async () => {
    mockUnpublishOperation('ALREADY_UNPUBLISHED')

    await renderDialog()

    expect(screen.getByRole('button', {name: CONFIRM})).toBeDisabled()
    expect(unpublishExecute).not.toHaveBeenCalled()
  })

  it('disables confirm for an id without a release, rather than unpublishing the document', async () => {
    await renderDialog({documentVersionId: 'drafts.my-doc'})

    expect(screen.getByRole('button', {name: CONFIRM})).toBeDisabled()
  })

  it('stays open until the version is unpublished', async () => {
    const onClose = vi.fn()
    await renderDialog({onClose})

    const endUnpublish = await confirmUnpublish()
    expect(unpublishExecute).toHaveBeenCalledTimes(1)
    expect(screen.getByRole('button', {name: CONFIRM})).toBeDisabled()
    expect(onClose).not.toHaveBeenCalled()

    await endUnpublish({type: 'success'})
    expect(onClose).toHaveBeenCalledTimes(1)
    expect(toastPush).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({status: 'success'}))
  })

  it('reports a failed unpublish instead of closing silently', async () => {
    const onClose = vi.fn()
    await renderDialog({onClose})

    const endUnpublish = await confirmUnpublish()
    await endUnpublish({type: 'error', error: new Error('nope')})

    expect(toastPush).toHaveBeenCalledExactlyOnceWith(
      expect.objectContaining({status: 'error', description: 'nope'}),
    )
    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('leaves completion toasts to DocumentOperationResults when opted out', async () => {
    const onClose = vi.fn()
    await renderDialog({onClose, showCompletionToasts: false})

    const endUnpublish = await confirmUnpublish()
    await endUnpublish({type: 'success'})

    expect(onClose).toHaveBeenCalledTimes(1)
    expect(toastPush).not.toHaveBeenCalled()
  })

  it('stays open to try again when a newer operation replaces the unpublish', async () => {
    const onClose = vi.fn()
    await renderDialog({onClose})

    const endUnpublish = await confirmUnpublish()
    await endUnpublish({type: 'cancelled'})

    expect(screen.getByRole('button', {name: CONFIRM})).toBeEnabled()
    expect(onClose).not.toHaveBeenCalled()
    expect(toastPush).not.toHaveBeenCalled()
  })

  it('cannot be dismissed until the unpublish ends', async () => {
    const onClose = vi.fn()
    await renderDialog({onClose})

    const endUnpublish = await confirmUnpublish()
    expect(screen.getByTestId('cancel-button')).toBeDisabled()
    await userEvent.click(screen.getByRole('button', {name: 'Close dialog'}))
    await userEvent.keyboard('{Escape}')
    await userEvent.click(document.body)
    expect(onClose).not.toHaveBeenCalled()

    await endUnpublish({type: 'cancelled'})
    expect(screen.getByTestId('cancel-button')).toBeEnabled()
    await userEvent.click(document.body)
    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('still closes when the version is marked as unpublished first, which hides it', async () => {
    const onClose = vi.fn()
    const {unmount} = await renderDialog({onClose})

    const endUnpublish = await confirmUnpublish()
    unmount()
    await endUnpublish({type: 'success'})

    expect(onClose).toHaveBeenCalledTimes(1)
  })
})
