import {render, screen} from '@testing-library/react'
import {userEvent} from '@testing-library/user-event'
import {Subject, of, throwError} from 'rxjs'
import {expect, test, vi} from 'vitest'

import {getMockWorkspace} from '../../../../../test/testUtils/getMockWorkspaceFromConfig'
import {createTestProvider} from '../../../../../test/testUtils/TestProvider'
import {perspectiveContextValueMock} from '../../../perspective/__mocks__/usePerspective.mock'
import {type DocumentPreviewStore} from '../../../preview/documentPreviewStore'
import {webmcpUsEnglishLocaleBundle} from '../../i18n'
import {type AgentChange} from '../../runtime/runCapability'
import {type WebMcpStudioState} from '../../types'
import {AgentChangeToasts} from '../AgentChangeToasts'

const observeForPreview = vi.hoisted(() => vi.fn<DocumentPreviewStore['observeForPreview']>())
vi.mock(import('../../../store/datastores'), async (importOriginal) => ({
  ...(await importOriginal()),
  useDocumentPreviewStore: () =>
    ({observeForPreview}) as Partial<DocumentPreviewStore> as DocumentPreviewStore,
}))

const setup = async () => {
  const config = {
    schema: {types: [{name: 'author', type: 'document', fields: [{name: 'a', type: 'string'}]}]},
    i18n: {bundles: [webmcpUsEnglishLocaleBundle]},
  }
  const TestProvider = await createTestProvider({config, resources: [webmcpUsEnglishLocaleBundle]})
  const workspace = await getMockWorkspace({config})
  const changes$ = new Subject<AgentChange>()
  const navigateUrl = vi.fn()
  const resolveIntentLink = vi.fn(() => '/test/intent')
  const router: Partial<WebMcpStudioState['router']> = {navigateUrl, resolveIntentLink}
  const state: WebMcpStudioState = {
    workspace,
    perspective: perspectiveContextValueMock,
    releases: new Map(),
    router: router as WebMcpStudioState['router'],
  }
  const getStudioState = () => state
  render(
    <TestProvider>
      <AgentChangeToasts changes$={changes$} getStudioState={getStudioState} />
    </TestProvider>,
  )
  return {changes$, navigateUrl, resolveIntentLink}
}

const createChange = (version: string): AgentChange => ({
  title: 'Send to review',
  document: {id: 'a', type: 'author', version},
})

test('links to the version of the document that the agent changed', async () => {
  observeForPreview.mockReturnValue(of({isLoading: false, snapshot: {title: 'Ada'}}))
  const {changes$, navigateUrl, resolveIntentLink} = await setup()
  changes$.next(createChange('rSummer'))
  await userEvent.click(await screen.findByRole('link', {name: 'Ada'}))

  expect(screen.getByText('An agent ran “Send to review”')).toBeInTheDocument()
  expect(resolveIntentLink).toHaveBeenCalledWith('edit', {id: 'a', type: 'author'}, [
    ['perspective', 'rSummer'],
  ])
  expect(navigateUrl).toHaveBeenCalledExactlyOnceWith({path: '/test/intent'})
})

test('still links to the document when its title cannot be read', async () => {
  observeForPreview.mockReturnValue(throwError(() => new Error('Offline')))
  const {changes$, resolveIntentLink} = await setup()
  changes$.next(createChange('drafts'))

  expect(await screen.findByRole('link', {name: 'Open document'})).toBeInTheDocument()
  expect(resolveIntentLink).toHaveBeenCalledWith('edit', expect.anything(), [['perspective', '']])
})
