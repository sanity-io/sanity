import {queryHelpers, render, screen} from '@testing-library/react'
import {beforeAll, describe, expect, it, vi} from 'vitest'

import {createTestProvider} from '../../../../../../../test/testUtils/TestProvider'
import {type Panes} from '../../../../../structureResolvers/useResolvedPanes'
import {DocumentHeaderBreadcrumb} from '../DocumentHeaderBreadcrumb'

vi.mock('../DocumentHeaderBreadcrumbItem', () => ({
  DocumentHeaderBreadcrumbItem: ({paneData}: {paneData: Panes['paneDataItems'][number]}) => (
    <span data-testid="document-header-breadcrumb-item">{paneData.key}</span>
  ),
}))

let wrapper: React.ComponentType<{children: React.ReactNode}>

const paneDataItems: Panes['paneDataItems'] = [
  {
    active: false,
    childItemId: 'doc-1',
    groupIndex: 0,
    index: 0,
    itemId: 'articles',
    key: 'articles-0',
    maximized: false,
    pane: {
      id: 'articles',
      title: 'Articles',
      type: 'documentList',
      schemaTypeName: 'article',
      options: {filter: '_type == "article"'},
    },
    params: {},
    path: 'articles',
    payload: undefined,
    selected: true,
    siblingIndex: 0,
  },
  {
    active: true,
    childItemId: null,
    groupIndex: 1,
    index: 1,
    itemId: 'doc-1',
    key: 'doc-1-1',
    maximized: true,
    pane: {
      id: 'doc-1',
      title: 'Article',
      type: 'document',
      options: {id: 'doc-1', type: 'article'},
    },
    params: {},
    path: 'articles;doc-1',
    payload: undefined,
    selected: true,
    siblingIndex: 0,
  },
]

function queryBreadcrumbs() {
  return queryHelpers.queryAllByAttribute('data-sanity-document-breadcrumb', document.body, '')
}

beforeAll(async () => {
  wrapper = await createTestProvider()
})

describe('DocumentHeaderBreadcrumb', () => {
  it('marks the breadcrumb with the attribute a host selects on to hide it', async () => {
    render(<DocumentHeaderBreadcrumb paneDataItems={paneDataItems} currentPaneIndex={1} />, {
      wrapper,
    })

    await screen.findByTestId('document-header-breadcrumb')

    expect(queryBreadcrumbs()).toHaveLength(1)
  })

  it('puts the attribute on the breadcrumb container that holds the breadcrumb items', async () => {
    render(<DocumentHeaderBreadcrumb paneDataItems={paneDataItems} currentPaneIndex={1} />, {
      wrapper,
    })

    const items = await screen.findAllByTestId('document-header-breadcrumb-item')
    const [breadcrumb] = queryBreadcrumbs()

    expect(breadcrumb).toBe(screen.getByTestId('document-header-breadcrumb'))
    expect(items).toHaveLength(2)
    for (const item of items) {
      expect(breadcrumb).toContainElement(item)
    }
  })
})
