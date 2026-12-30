import {type SanityDocumentLike} from '@sanity/types'
import {act, render} from '@testing-library/react'
import {type ComponentProps, type ReactNode} from 'react'
import {defineConfig, defineField, defineType} from 'sanity'
import {PaneContext, PaneLayoutContext, PaneRouterContext} from 'sanity/_singletons'
import {vi} from 'vitest'

import {createTestProvider} from '../../../../../test/testUtils/TestProvider'
import {type PaneLayoutContextValue} from '../../../components/pane/types'
import {type PaneRouterContextValue} from '../../../components/paneRouter/types'
import {type DocumentListPaneNode} from '../../../types'
import {DocumentListPane} from '../DocumentListPane'
import {DocumentListPaneContent} from '../DocumentListPaneContent'
import {type useDocumentList} from '../useDocumentList'

type DocumentListState = ReturnType<typeof useDocumentList>
type ContentProps = ComponentProps<typeof DocumentListPaneContent>

const bookType = defineType({
  name: 'book',
  type: 'document',
  fields: [
    defineField({name: 'title', type: 'string'}),
    defineField({name: 'year', type: 'number'}),
  ],
  preview: {
    select: {title: 'title', year: 'year'},
    prepare({title, year}, viewOptions) {
      const sortedBy = viewOptions?.ordering?.by.map((entry) => entry.field).join(', ')
      return {title: `${title} (${year})`, subtitle: sortedBy && `sorted by ${sortedBy}`}
    },
  },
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

export function listItems(documents: SanityDocumentLike[]): ContentProps['items'] {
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

const booksPane: DocumentListPaneNode = {
  id: 'books',
  type: 'documentList',
  title: 'Books',
  schemaTypeName: 'book',
  options: {filter: '_type == "book"'},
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
 * Renders under fake timers, without the structure locale bundle, so pane text renders as its key.
 * `followRealTime` is for `userEvent`, which waits on a real timer after every event.
 */
async function renderInPane(children: ReactNode, options: {followRealTime?: boolean}) {
  const wrapper = await createTestProvider({
    config: defineConfig({projectId: 'test', dataset: 'test', schema: {types: [bookType]}}),
    resources: [],
  })
  vi.useFakeTimers({shouldAdvanceTime: options.followRealTime ?? false})
  const view = render(<PaneProviders>{children}</PaneProviders>, {wrapper})
  await act(() => vi.advanceTimersByTimeAsync(0))
  return view
}

export function renderDocumentListPaneContent(
  props: Partial<ContentProps>,
  options: {followRealTime?: boolean} = {},
) {
  return renderInPane(
    <DocumentListPaneContent
      error={null}
      filterIsSimpleTypeConstraint
      hasSearchQuery={false}
      isActive
      isConnected
      isLazyLoading={false}
      isLoading={false}
      canRetry={false}
      items={[]}
      loadingVariant="initial"
      onEndReached={() => {}}
      paneTitle="Books"
      searchInputElement={null}
      showIcons
      {...props}
    />,
    options,
  )
}

export function renderDocumentListPane() {
  return renderInPane(
    <DocumentListPane paneKey="books" index={0} itemId="books" isActive pane={booksPane} />,
    {},
  )
}
