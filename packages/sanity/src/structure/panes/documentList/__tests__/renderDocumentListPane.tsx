import {type SanityDocumentLike} from '@sanity/types'
import {act, render} from '@testing-library/react'
import {type ReactNode} from 'react'
import {defineConfig, defineField, defineType} from 'sanity'
import {PaneContext, PaneLayoutContext, PaneRouterContext} from 'sanity/_singletons'
import {vi} from 'vitest'

import {createTestProvider} from '../../../../../test/testUtils/TestProvider'
import {type PaneLayoutContextValue} from '../../../components/pane/types'
import {type PaneRouterContextValue} from '../../../components/paneRouter/types'
import {type DocumentListPaneNode} from '../../../types'
import {DocumentListPane} from '../DocumentListPane'
import {type useDocumentList} from '../useDocumentList'

export type DocumentListState = ReturnType<typeof useDocumentList>

export const bookType = defineType({
  name: 'book',
  type: 'document',
  fields: [defineField({name: 'title', type: 'string'})],
  preview: {select: {title: 'title'}},
})

export function listState(state: Partial<DocumentListState> = {}): DocumentListState {
  return {
    error: null,
    onRetry: vi.fn(),
    isLoading: false,
    items: [],
    isRetrying: false,
    canRetry: false,
    retryCount: 0,
    autoRetry: false,
    connected: true,
    fromCache: false,
    onLoadFullList: vi.fn(),
    isLoadingFullList: false,
    ...state,
  }
}

export function listItems(documents: SanityDocumentLike[]): DocumentListState['items'] {
  return documents.map((document) => ({...document, hasDraft: false, hasPublished: true}))
}

const RowLink: PaneRouterContextValue['ChildLink'] = ({childId, children}) => (
  <div data-testid="row-link" data-child-id={childId}>
    {children}
  </div>
)

const paneRouter: PaneRouterContextValue = {
  index: 0,
  groupIndex: 0,
  siblingIndex: 0,
  payload: undefined,
  params: {},
  hasGroupSiblings: false,
  groupLength: 1,
  routerPanesState: [],
  ChildLink: RowLink,
  ReferenceChildLink: ({children}) => <>{children}</>,
  handleEditReference: () => {},
  ParameterizedLink: () => null,
  replaceCurrent: () => {},
  closeCurrent: () => {},
  closeCurrentAndAfter: () => {},
  duplicateCurrent: () => {},
  setView: () => {},
  setParams: () => {},
  setPayload: () => {},
  createPathWithParams: () => '',
  navigateIntent: () => {},
}

const paneLayout: PaneLayoutContextValue = {
  collapse: () => {},
  collapsed: false,
  expand: () => {},
  expandedElement: null,
  mount: () => () => {},
  resize: () => {},
  resizing: false,
  panes: [],
}

const expandedPane = {
  collapse: () => {},
  collapsed: false,
  expand: () => {},
  index: 0,
  isLast: true,
  rootElement: null,
}

function PaneProviders(props: {children: ReactNode}) {
  return (
    <PaneRouterContext.Provider value={paneRouter}>
      <PaneLayoutContext.Provider value={paneLayout}>
        <PaneContext.Provider value={expandedPane}>{props.children}</PaneContext.Provider>
      </PaneLayoutContext.Provider>
    </PaneRouterContext.Provider>
  )
}

/**
 * Renders the document list pane under fake timers. The structure locale bundle is not loaded, so
 * the pane's own text renders as its locale key. A test that drives `userEvent` needs
 * `followRealTime`: Testing Library waits on a real timer after every event.
 */
export async function renderDocumentListPane(
  options: {filter?: string; followRealTime?: boolean} = {},
) {
  const wrapper = await createTestProvider({
    config: defineConfig({projectId: 'test', dataset: 'test', schema: {types: [bookType]}}),
    resources: [],
  })
  vi.useFakeTimers({shouldAdvanceTime: options.followRealTime ?? false})
  const pane = {
    id: 'books',
    type: 'documentList',
    title: 'Books',
    options: {filter: options.filter ?? '_type == "book"'},
  } as DocumentListPaneNode

  const view = render(
    <PaneProviders>
      <DocumentListPane paneKey="books" index={0} itemId="books" isActive pane={pane} />
    </PaneProviders>,
    {wrapper},
  )
  await act(() => vi.advanceTimersByTimeAsync(0))
  return view
}
