import {act, render, screen} from '@testing-library/react'
import {
  type ComponentType,
  type ContextType,
  type PropsWithChildren,
  type ReactNode,
  useLayoutEffect,
} from 'react'
import {DiffViewContext, DocumentPaneContext} from 'sanity/_singletons'
import {route, RouterProvider, type SearchParam} from 'sanity/router'
import {beforeEach, describe, expect, test, vi} from 'vitest'

import {createTestProvider} from '../../../../../test/testUtils/TestProvider'
import {type SingleWorkspace} from '../../../config/types'
import {DiffViewEntered} from '../../__telemetry__/diffView.telemetry'
import {useCompareVersionsDocuments} from '../../hooks/useCompareVersionsDocuments'
import {useDiffView} from '../../hooks/useDiffView'
import {diffViewUsEnglishLocaleBundle} from '../../i18n'
import {type DiffViewContextValue} from '../../types/diffViewContext'
import DiffViewDocumentLayout from '../DiffViewDocumentLayout'

vi.mock('../DiffView', () => ({
  DiffView: ({documentId}: {documentId: string}) => (
    <div data-testid="diff-view-dialog">{documentId}</div>
  ),
}))

const telemetryLog = vi.hoisted(() => vi.fn())

vi.mock('@sanity/telemetry/react', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  useTelemetry: () => ({log: telemetryLog}),
}))

vi.mock('../../hooks/useCompareVersionsDocuments', () => ({
  useCompareVersionsDocuments: vi.fn(),
}))

const DOCUMENT_PANE = {
  displayed: {_id: 'drafts.doc-1', _type: 'author'},
  editState: null,
  value: {_id: 'drafts.doc-1', _type: 'author'},
} as NonNullable<ContextType<typeof DocumentPaneContext>>

const DIFF_VIEW_PARAMS: SearchParam[] = [
  ['diffView', 'version'],
  ['previousDocument', 'author,doc-1'],
  ['nextDocument', 'author,drafts.doc-1'],
]

const captured: {diffView: DiffViewContextValue | null} = {diffView: null}

function Probe() {
  const diffView = useDiffView()
  useLayoutEffect(() => {
    captured.diffView = diffView
  })
  return <div data-testid="document" />
}

function renderDefault() {
  return <Probe />
}

function Layout() {
  return (
    <DiffViewDocumentLayout
      documentId="doc-1"
      documentType="author"
      renderDefault={renderDefault}
    />
  )
}

async function renderLayout({
  children = <Layout />,
  config,
  searchParams = [],
}: {
  children?: ReactNode
  config?: Partial<SingleWorkspace>
  searchParams?: SearchParam[]
} = {}) {
  const TestProvider = await createTestProvider({
    config,
    resources: [diffViewUsEnglishLocaleBundle],
  })
  const onNavigate = vi.fn<(opts: {path: string; replace?: boolean}) => void>()
  const wrapper: ComponentType<PropsWithChildren> = ({children: content}) => (
    <TestProvider>
      <RouterProvider
        router={route.create('/')}
        state={{_searchParams: searchParams}}
        onNavigate={onNavigate}
      >
        <DocumentPaneContext.Provider value={DOCUMENT_PANE}>{content}</DocumentPaneContext.Provider>
      </RouterProvider>
    </TestProvider>
  )

  const {rerender} = render(children, {wrapper})

  return {onNavigate, rerender}
}

describe('DiffViewDocumentLayout', () => {
  beforeEach(() => {
    captured.diffView = null
    telemetryLog.mockClear()
    vi.mocked(useCompareVersionsDocuments).mockReturnValue({
      previousId: 'doc-1',
      nextId: 'drafts.doc-1',
    })
  })

  test('renders the document with the diff view available, and no dialog without the URL params', async () => {
    await renderLayout()

    expect(screen.getByTestId('document')).toBeInTheDocument()
    expect(screen.queryByTestId('diff-view-dialog')).not.toBeInTheDocument()
    expect(captured.diffView).toEqual({
      navigateDiffView: expect.any(Function),
      compareVersions: expect.any(Function),
    })
  })

  test('opens the dialog from the URL params', async () => {
    await renderLayout({searchParams: DIFF_VIEW_PARAMS})

    expect(screen.getAllByTestId('diff-view-dialog')).toHaveLength(1)
  })

  test('opens one dialog when registered twice', async () => {
    await renderLayout({
      searchParams: DIFF_VIEW_PARAMS,
      children: (
        <DiffViewDocumentLayout
          documentId="doc-1"
          documentType="author"
          renderDefault={() => <Layout />}
        />
      ),
    })

    expect(screen.getAllByTestId('diff-view-dialog')).toHaveLength(1)
    expect(screen.getByTestId('document')).toBeInTheDocument()
  })

  test.each([
    ['the layout of the compared document', 'author,drafts.doc-2', 'doc-2'],
    ['the first layout when no compared document is on screen', 'author,doc-3', 'doc-1'],
  ])('opens one dialog with several documents on screen, from %s', async (_, previous, owner) => {
    await renderLayout({
      searchParams: [
        ['diffView', 'version'],
        ['previousDocument', previous],
        ['nextDocument', 'author,versions.r1.doc-2'],
      ],
      children: (
        <>
          <Layout />
          <DiffViewDocumentLayout
            documentId="doc-2"
            documentType="author"
            renderDefault={renderDefault}
          />
        </>
      ),
    })

    expect(screen.getAllByTestId('diff-view-dialog').map((dialog) => dialog.textContent)).toEqual([
      owner,
    ])
  })

  test('logs the entry once when the compared document mounts after another one', async () => {
    const searchParams: SearchParam[] = [
      ['diffView', 'version'],
      ['previousDocument', 'author,drafts.doc-2'],
      ['nextDocument', 'author,versions.r1.doc-2'],
    ]
    const {rerender} = await renderLayout({searchParams})
    expect(screen.getByTestId('diff-view-dialog')).toHaveTextContent('doc-1')

    rerender(
      <>
        <Layout />
        <DiffViewDocumentLayout
          documentId="doc-2"
          documentType="author"
          renderDefault={renderDefault}
        />
      </>,
    )

    expect(screen.getAllByTestId('diff-view-dialog').map((dialog) => dialog.textContent)).toEqual([
      'doc-2',
    ])
    expect(telemetryLog.mock.calls.filter(([event]) => event === DiffViewEntered)).toHaveLength(1)
  })

  test('renders only the document when the diff view is disabled', async () => {
    await renderLayout({
      searchParams: DIFF_VIEW_PARAMS,
      children: (
        <DiffViewContext value={null}>
          <Layout />
        </DiffViewContext>
      ),
    })

    expect(screen.getByTestId('document')).toBeInTheDocument()
    expect(screen.queryByTestId('diff-view-dialog')).not.toBeInTheDocument()
    expect(captured.diffView).toBeNull()
  })

  test('compares the displayed version with the one beneath it', async () => {
    const {onNavigate} = await renderLayout()

    act(() => captured.diffView?.compareVersions?.())

    expect(onNavigate).toHaveBeenCalledTimes(1)
    const params = new URLSearchParams(onNavigate.mock.calls[0][0].path.split('?')[1])
    expect(Object.fromEntries(params)).toEqual({
      diffView: 'version',
      previousDocument: 'author,doc-1',
      nextDocument: 'author,drafts.doc-1',
    })
  })

  test('has nothing to compare when the document has no other version', async () => {
    vi.mocked(useCompareVersionsDocuments).mockReturnValue(undefined)
    await renderLayout()

    expect(captured.diffView?.compareVersions).toBeUndefined()
  })

  test('opens the displayed version alone with Variants and the document group inventory on', async () => {
    vi.mocked(useCompareVersionsDocuments).mockReturnValue(undefined)
    const {onNavigate} = await renderLayout({
      config: {beta: {variants: {enabled: true}, documentGroupInventory: {enabled: true}}},
      searchParams: [['nextDocument', 'author,versions.old.doc-1']],
    })

    act(() => captured.diffView?.compareVersions?.())

    const params = new URLSearchParams(onNavigate.mock.calls[0][0].path.split('?')[1])
    expect(Object.fromEntries(params)).toEqual({
      diffView: 'version',
      previousDocument: 'author,drafts.doc-1',
    })
  })
})
