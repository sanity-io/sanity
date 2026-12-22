import {ClientError} from '@sanity/client'
import {act, render, screen} from '@testing-library/react'
import {type ReactNode} from 'react'
import {Subject} from 'rxjs'
import {beforeEach, expect, test, vi} from 'vitest'

import {type OperationError} from '../../../core/store/document/document-pair/operationEvents'
import resources from '../../i18n/resources'
import {DocumentOperationResults} from './DocumentOperationResults'

const {push, paneRouter, openDialog, operationEvents} = vi.hoisted(() => ({
  push: vi.fn<(toast: {title: string; description: ReactNode; status: string}) => void>(),
  paneRouter: {closeCurrentAndAfter: vi.fn()},
  openDialog: vi.fn(),
  operationEvents: vi.fn(),
}))

vi.mock('@sanity/ui/toast', () => ({useToast: () => ({push})}))
vi.mock('../../../core/store/datastores', () => ({
  useDocumentStore: () => ({pair: {operationEvents}}),
}))
vi.mock('../../../core/hooks/useProjectId', () => ({useProjectId: () => 'example-project'}))
vi.mock('sanity/i18n', async (importOriginal) => {
  const actual = await importOriginal<typeof import('sanity/i18n')>()
  const t = (key: keyof typeof resources) => resources[key]
  return {...actual, useTranslation: () => ({t})}
})
vi.mock('../../../core/limits/context/documents/DocumentLimitUpsellProvider', () => ({
  useDocumentLimitsUpsellContext: () => ({handleOpenDialog: openDialog}),
}))
vi.mock('sanity', () => ({usePerspective: () => ({})}))
vi.mock('../../components/paneRouter/usePaneRouter', () => ({usePaneRouter: () => paneRouter}))
vi.mock('./useDocumentPane', () => ({useDocumentPane: () => ({value: {}})}))
vi.mock('./useDocumentPaneInfo', () => ({
  useDocumentPaneInfo: () => ({documentId: 'example', documentType: 'article'}),
}))
vi.mock('./useDocumentTitle', () => ({useDocumentTitle: () => ({title: 'Example'})}))

beforeEach(() => {
  vi.clearAllMocks()
})

test.each([
  [402, 'datasetReadOnlyError', 'commit', 'Private dataset is read-only'],
  [409, 'projectContentFrozenError', 'publish', 'Dataset writes are temporarily paused'],
] as const)('shows an expanded error toast for %i %s', (statusCode, code, op, title) => {
  const events = new Subject<OperationError>()
  operationEvents.mockReturnValue(events)
  render(<DocumentOperationResults />)
  const event: OperationError = {
    type: 'error',
    op,
    id: 'example',
    idPair: {publishedId: 'example', draftId: 'drafts.example'},
    error: new ClientError({
      body: {error: code},
      headers: {},
      method: 'POST',
      statusCode,
      statusMessage: 'Write blocked',
      url: 'https://example.test/mutate',
    }),
  }
  act(() => events.next(event))

  expect(push).toHaveBeenCalledTimes(1)
  expect(openDialog).not.toHaveBeenCalled()
  const [[toast]] = push.mock.calls
  expect(toast).toMatchObject({status: 'error', title, closable: true})

  const {container} = render(<>{toast.description}</>)
  expect(container.querySelector('details')).toBeNull()
  expect(container).toHaveTextContent('You can still read content.')
  if (statusCode === 402) {
    expect(screen.getByRole('link', {name: 'Manage datasets'})).toHaveAttribute(
      'href',
      'https://www.sanity.io/manage/project/example-project/datasets',
    )
    expect(container).toHaveTextContent('upgrade your plan or make the dataset public')
  } else {
    expect(container).toHaveTextContent('Contact Sanity Support')
    expect(screen.queryByRole('link')).toBeNull()
  }
})
