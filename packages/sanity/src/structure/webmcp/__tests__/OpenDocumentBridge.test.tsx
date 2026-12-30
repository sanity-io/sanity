import {type Path} from '@sanity/types'
import {render} from '@testing-library/react'
import {Activity} from 'react'
import {usePerspective} from 'sanity'
import {DocumentPaneContext, WebMcpRuntimeContext} from 'sanity/_singletons'
import {beforeEach, describe, expect, type Mock, test, vi} from 'vitest'

import {createRegistry} from '../../../core/webmcp/runtime/createRegistry'
import {type OpenDocument, type WebMcpRuntime} from '../../../core/webmcp/types'
import {perspectiveContextValueMock} from '../../__mocks__/usePerspective.mock'
import {type DocumentPaneContextValue} from '../../panes/document/DocumentPaneContext'
import {OpenDocumentBridge} from '../OpenDocumentBridge'

vi.mock('sanity', async (importOriginal) => ({
  ...(await importOriginal()),
  usePerspective: vi.fn(),
}))

const NO_FOCUS: Path = []

const mockUsePerspective = usePerspective as Mock<typeof usePerspective>
interface PaneProps {
  runtime: WebMcpRuntime | null
  focusPath?: Path
  mode?: 'visible' | 'hidden'
}

const Pane = ({runtime, focusPath = NO_FOCUS, mode = 'visible'}: PaneProps) => {
  const documentPane = {
    documentId: 'article-1',
    documentType: 'article',
    focusPath,
  } as DocumentPaneContextValue

  return (
    <Activity mode={mode}>
      <WebMcpRuntimeContext.Provider value={runtime}>
        <DocumentPaneContext.Provider value={documentPane}>
          <OpenDocumentBridge />
        </DocumentPaneContext.Provider>
      </WebMcpRuntimeContext.Provider>
    </Activity>
  )
}

const createRuntime = () => ({openDocuments: createRegistry<OpenDocument>()}) as WebMcpRuntime

describe('OpenDocumentBridge', () => {
  beforeEach(() => {
    mockUsePerspective.mockReturnValue({...perspectiveContextValueMock, bundle: 'rSummer'})
  })

  test('registers the document while its pane is visible', () => {
    const runtime = createRuntime()
    const {rerender, unmount} = render(<Pane runtime={runtime} />)
    expect(runtime.openDocuments.getAll()).toEqual([
      expect.objectContaining({
        documentId: 'article-1',
        documentType: 'article',
        version: 'rSummer',
        variant: null,
      }),
    ])

    rerender(<Pane runtime={runtime} mode="hidden" />)
    expect(runtime.openDocuments.getAll()).toEqual([])

    rerender(<Pane runtime={runtime} />)
    expect(runtime.openDocuments.getAll()).toHaveLength(1)

    unmount()
    expect(runtime.openDocuments.getAll()).toEqual([])
  })

  test('keeps the field focused last after it lost focus', () => {
    const runtime = createRuntime()
    const {rerender} = render(<Pane runtime={runtime} />)
    const [document] = runtime.openDocuments.getAll()
    expect(document.getFocusPath()).toBeNull()

    rerender(<Pane runtime={runtime} focusPath={['content', {_key: 'a'}, 'heading']} />)
    rerender(<Pane runtime={runtime} />)

    expect(document.getFocusPath()).toBe('content[_key=="a"].heading')
    expect(runtime.openDocuments.getAll()).toEqual([document])
  })

  test('offers no actions yet', () => {
    const runtime = createRuntime()
    render(<Pane runtime={runtime} />)
    const [document] = runtime.openDocuments.getAll()

    expect(document.listActions()).toEqual([])
    expect(document.requestAction('publish')).toMatchObject({code: 'ACTION_NOT_FOUND'})
  })

  test('does nothing without a runtime', () => {
    expect(() => render(<Pane runtime={null} />)).not.toThrow()
  })
})
