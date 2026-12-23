import {defineType} from '@sanity/types'
import {act, render, screen, waitFor} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import {beforeEach, describe, expect, it, vi} from 'vitest'

import {createTestProvider} from '../../../../../../test/testUtils/TestProvider'
import {defineConfig} from '../../../../config/defineConfig'
import {useDocumentOperation} from '../../../../hooks/useDocumentOperation'
import {useTargetDocumentState} from '../../../../hooks/useTargetDocumentState'
import {type OperationOutcome} from '../../../../store/document/document-pair/operations/types'
import {promiseWithResolvers} from '../../../../util/promiseWithResolvers'
import {DiscardVersionDialog} from '../DiscardVersionDialog'

const {previewSpy, toastPush} = vi.hoisted(() => ({previewSpy: vi.fn(), toastPush: vi.fn()}))

vi.mock('@sanity/ui/toast', async (importOriginal) => ({
  ...(await importOriginal()),
  useToast: vi.fn(() => ({push: toastPush})),
}))

// Capture the props the document preview is rendered with so we can assert the
// perspective the dialog resolves it under.
vi.mock('../../../../preview/components/Preview', () => ({
  Preview: (props: Record<string, unknown>) => {
    previewSpy(props)
    return null
  },
}))

vi.mock('../../../../hooks/useDocumentOperation', () => ({
  useDocumentOperation: vi.fn(),
}))

// The target document lookup needs the document preview store (mocked away above), so it is
// mocked per test. The default resolves to the base draft/published pair (no scopeId).
vi.mock('../../../../hooks/useTargetDocumentState', async (importOriginal) => ({
  ...(await importOriginal()),
  useTargetDocumentState: vi.fn(),
}))

const READY_BASE_TARGET = {
  status: 'ready',
  targetDocument: undefined,
  scopeId: undefined,
  variant: undefined,
  siblings: {published: undefined, draft: undefined, version: undefined},
} as const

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

const CONFIRM_RELEASE = 'discard-version-dialog.title-release'
const discardExecute = vi.fn<() => Promise<OperationOutcome>>()

function mockDiscardOperation(disabled: false | 'NO_CHANGES' = false) {
  vi.mocked(useDocumentOperation).mockReturnValue({
    discardChanges: {disabled, executeAsync: discardExecute},
  } as unknown as ReturnType<typeof useDocumentOperation>)
}

/** Confirms the dialog, and returns a function that ends the discard this starts. */
async function confirmDiscard() {
  const {promise, resolve} = promiseWithResolvers<OperationOutcome>()
  discardExecute.mockReturnValue(promise)
  await userEvent.click(screen.getByRole('button', {name: CONFIRM_RELEASE}))
  return (outcome: OperationOutcome) => act(async () => resolve(outcome))
}

async function renderDialog(props: {
  versionId: string
  isGoingToUnpublish?: boolean
  onClose?: () => void
  showCompletionToasts?: boolean
}) {
  const wrapper = await createTestProvider({config})
  return render(
    <DiscardVersionDialog
      onClose={props.onClose ?? vi.fn()}
      versionId={props.versionId}
      documentType="testDoc"
      fromPerspective="drafts"
      isGoingToUnpublish={props.isGoingToUnpublish ?? false}
      showCompletionToasts={props.showCompletionToasts}
    />,
    {wrapper},
  )
}

beforeEach(() => {
  previewSpy.mockClear()
  toastPush.mockClear()
  discardExecute.mockClear()
  vi.mocked(useDocumentOperation).mockReset()
  vi.mocked(useTargetDocumentState).mockReturnValue(READY_BASE_TARGET)
  mockDiscardOperation()
})

describe('DiscardVersionDialog preview perspective', () => {
  it('previews a discarded draft under the drafts perspective', async () => {
    await renderDialog({versionId: 'drafts.my-doc'})
    await waitFor(() => expect(previewSpy).toHaveBeenCalled())
    expect(previewSpy).toHaveBeenLastCalledWith(
      expect.objectContaining({perspectiveStack: ['drafts']}),
    )
  })

  it('previews a discarded release version under its release perspective', async () => {
    await renderDialog({versionId: 'versions.rSummer.my-doc'})
    await waitFor(() => expect(previewSpy).toHaveBeenCalled())
    expect(previewSpy).toHaveBeenLastCalledWith(
      expect.objectContaining({perspectiveStack: ['rSummer']}),
    )
  })

  it('previews the published document (empty perspective) when unpublishing', async () => {
    await renderDialog({versionId: 'drafts.my-doc', isGoingToUnpublish: true})
    await waitFor(() => expect(previewSpy).toHaveBeenCalled())
    expect(previewSpy).toHaveBeenLastCalledWith(expect.objectContaining({perspectiveStack: []}))
  })
})

describe('DiscardVersionDialog operation target', () => {
  it('targets the release encoded in the version id, not the selected perspective', async () => {
    // A variant of another bundle is selected while the dialog is opened for a release version.
    vi.mocked(useTargetDocumentState).mockReturnValue({
      status: 'ready',
      targetDocument: undefined,
      scopeId: 'someVariantScope',
      variant: {_id: 'variant-doc'},
      siblings: {published: undefined, draft: undefined, version: undefined},
    } as unknown as ReturnType<typeof useTargetDocumentState>)

    await renderDialog({versionId: 'versions.rSummer.my-doc'})

    expect(useDocumentOperation).toHaveBeenCalledWith('my-doc', 'testDoc', 'rSummer')
  })

  it('follows the selected perspective when discarding a draft', async () => {
    await renderDialog({versionId: 'drafts.my-doc'})

    expect(useDocumentOperation).toHaveBeenCalledWith('my-doc', 'testDoc', undefined)
  })

  it('disables confirm while the perspective target is still resolving for a draft', async () => {
    vi.mocked(useTargetDocumentState).mockReturnValue({status: 'resolving'})

    await renderDialog({versionId: 'drafts.my-doc'})

    expect(screen.getByRole('button', {name: 'discard-version-dialog.title-draft'})).toBeDisabled()
  })

  it('confirms a release version even while the perspective target is resolving', async () => {
    vi.mocked(useTargetDocumentState).mockReturnValue({status: 'resolving'})

    await renderDialog({versionId: 'versions.rSummer.my-doc'})

    expect(screen.getByRole('button', {name: CONFIRM_RELEASE})).toBeEnabled()
  })
})

describe('DiscardVersionDialog completion', () => {
  it('does not execute and disables confirm when the operation is disabled', async () => {
    mockDiscardOperation('NO_CHANGES')

    await renderDialog({versionId: 'versions.rSummer.my-doc'})

    expect(screen.getByRole('button', {name: CONFIRM_RELEASE})).toBeDisabled()
    expect(discardExecute).not.toHaveBeenCalled()
  })

  it('stays open until the version is discarded', async () => {
    const onClose = vi.fn()
    await renderDialog({versionId: 'versions.rSummer.my-doc', onClose})

    const endDiscard = await confirmDiscard()
    expect(discardExecute).toHaveBeenCalledTimes(1)
    expect(screen.getByRole('button', {name: CONFIRM_RELEASE})).toBeDisabled()
    expect(onClose).not.toHaveBeenCalled()

    await endDiscard({type: 'success'})
    expect(onClose).toHaveBeenCalledTimes(1)
    expect(toastPush).not.toHaveBeenCalled()
  })

  it('reports a failed discard instead of closing silently', async () => {
    const onClose = vi.fn()
    await renderDialog({versionId: 'versions.rSummer.my-doc', onClose})

    const endDiscard = await confirmDiscard()
    await endDiscard({type: 'error', error: new Error('nope')})

    expect(toastPush).toHaveBeenCalledExactlyOnceWith(
      expect.objectContaining({status: 'error', description: 'nope'}),
    )
    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('leaves the failure toast to DocumentOperationResults when opted out', async () => {
    const onClose = vi.fn()
    await renderDialog({
      versionId: 'versions.rSummer.my-doc',
      onClose,
      showCompletionToasts: false,
    })

    const endDiscard = await confirmDiscard()
    await endDiscard({type: 'error', error: new Error('nope')})

    expect(onClose).toHaveBeenCalledTimes(1)
    expect(toastPush).not.toHaveBeenCalled()
  })

  it('stays open to try again when a newer operation replaces the discard', async () => {
    const onClose = vi.fn()
    await renderDialog({versionId: 'versions.rSummer.my-doc', onClose})

    const endDiscard = await confirmDiscard()
    await endDiscard({type: 'cancelled'})

    expect(screen.getByRole('button', {name: CONFIRM_RELEASE})).toBeEnabled()
    expect(onClose).not.toHaveBeenCalled()
  })

  it('cannot be dismissed until the discard ends', async () => {
    const onClose = vi.fn()
    await renderDialog({versionId: 'versions.rSummer.my-doc', onClose})

    const endDiscard = await confirmDiscard()
    expect(screen.getByTestId('cancel-button')).toBeDisabled()
    await userEvent.click(screen.getByRole('button', {name: 'Close dialog'}))
    await userEvent.keyboard('{Escape}')
    expect(onClose).not.toHaveBeenCalled()

    await endDiscard({type: 'cancelled'})
    expect(screen.getByTestId('cancel-button')).toBeEnabled()
    await userEvent.keyboard('{Escape}')
    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('still closes when the version it is shown for disappears first', async () => {
    const onClose = vi.fn()
    const {unmount} = await renderDialog({versionId: 'versions.rSummer.my-doc', onClose})

    const endDiscard = await confirmDiscard()
    unmount()
    await endDiscard({type: 'success'})

    expect(onClose).toHaveBeenCalledTimes(1)
  })
})
