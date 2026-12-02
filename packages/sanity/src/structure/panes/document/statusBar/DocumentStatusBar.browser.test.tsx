import {configure} from '@chromatic-com/vitest'
import noop from 'lodash-es/noop.js'
import {useState} from 'react'
import {DocumentPaneContext, PaneRouterContext} from 'sanity/_singletons'
import {describe, expect, test, vi} from 'vitest'
import {render} from 'vitest-browser-react'
import {page, userEvent} from 'vitest/browser'

import {TestWrapper} from '../../../../../test/browser/TestWrapper'
import {
  recordViewTransitions,
  waitForCssTransitions,
} from '../../../../../test/browser/viewTransitions'
import {type PaneRouterContextValue} from '../../../components/paneRouter/types'
import {type DocumentPaneContextValue} from '../DocumentPaneContext'
import {DocumentStatusBar} from './DocumentStatusBar'

// The bar's contents read the document's actions, badges and history; this test is about the bar
vi.mock('./DocumentBadges', () => ({DocumentBadges: () => null}))
vi.mock('./DocumentStatusBarActions', () => ({
  DocumentStatusBarActions: () => <button type="button">Publish</button>,
  HistoryStatusBarActions: () => <button type="button">Restore</button>,
}))
vi.mock('./DocumentStatusLine', () => ({DocumentStatusLine: () => <span>Document status</span>}))
vi.mock('./RevisionStatusLine', () => ({RevisionStatusLine: () => <span>Revision status</span>}))

const SCHEMA_TYPES: [] = []

const article = {
  _id: 'article-1',
  _type: 'article',
  _rev: 'rev-1',
  _createdAt: '2025-01-02T12:00:00Z',
  _updatedAt: '2025-01-02T12:00:00Z',
}

const documentPane = {
  editState: {ready: true, published: article, draft: null, version: null},
  revisionNotFound: false,
  targetDocumentState: {status: 'ready', targetDocument: article},
} as DocumentPaneContextValue

function paneRouter(params: Record<string, string | undefined>): PaneRouterContextValue {
  return {
    index: 1,
    groupIndex: 1,
    siblingIndex: 0,
    payload: undefined,
    params,
    hasGroupSiblings: false,
    groupLength: 1,
    routerPanesState: [],
    BackLink: () => null,
    ChildLink: () => null,
    ReferenceChildLink: () => null,
    handleEditReference: noop,
    ParameterizedLink: () => null,
    replaceCurrent: noop,
    closeCurrentAndAfter: noop,
    closeCurrent: noop,
    duplicateCurrent: noop,
    setView: noop,
    setParams: noop,
    setPayload: noop,
    navigateIntent: noop,
    createPathWithParams: () => '',
  }
}

/** The bar in a document pane whose revision param a button sets, with another button above */
function StatusBarHarness(props: {onToolClick: () => void}) {
  const [rev, setRev] = useState<string | undefined>(undefined)
  return (
    <TestWrapper schemaTypes={SCHEMA_TYPES}>
      <button onClick={props.onToolClick} type="button">
        Tool action
      </button>
      <button onClick={() => setRev('rev-0')} type="button">
        Show revision
      </button>
      <PaneRouterContext value={paneRouter({rev})}>
        <DocumentPaneContext value={documentPane}>
          <DocumentStatusBar />
        </DocumentPaneContext>
      </PaneRouterContext>
    </TestWrapper>
  )
}

describe('DocumentStatusBar fade', () => {
  configure({disableAutoSnapshot: true})

  test('fades the bar in as it switches to a revision, with the rest of the page clickable', async () => {
    const onToolClick = vi.fn()
    await render(<StatusBarHarness onToolClick={onToolClick} />)
    await expect.element(page.getByText('Document status')).toBeVisible()
    await waitForCssTransitions()

    const {records, release} = recordViewTransitions({hold: true})
    await userEvent.click(page.getByRole('button', {name: 'Show revision'}))
    await expect.poll(() => records.length).toBe(1)
    expect(records[0]).toEqual({
      types: ['sanity-fade-in'],
      rootName: 'none',
      enters: [
        {element: 'Card', duration: 300, easing: 'ease-out', keyframes: {opacity: ['0.2', '1']}},
      ],
    })

    // The fade is held midway
    await userEvent.click(page.getByRole('button', {name: 'Tool action'}))
    expect(onToolClick).toHaveBeenCalledTimes(1)

    release()
    await expect.element(page.getByText('Revision status')).toBeVisible()
  })
})
