import {renderHook} from '@testing-library/react'
import {type ReactNode} from 'react'
import {ResolvedPanesContext, StructureToolContext} from 'sanity/_singletons'
import {describe, expect, it} from 'vitest'

import {type Panes} from '../../../structureResolvers/useResolvedPanes'
import {type StructureToolContextValue} from '../../../types'
import {useStructureDocumentEditorHost} from '../structureDocumentEditorHost'

type PaneData = Panes['paneDataItems'][number]

const features: StructureToolContextValue['features'] = {
  backButton: true,
  resizablePanes: false,
  reviewChanges: true,
  splitPanes: false,
  splitViews: true,
}

function documentPaneData(id: string, maximized: boolean): PaneData {
  return {
    active: true,
    childItemId: null,
    groupIndex: 1,
    index: 1,
    itemId: id,
    key: `${id}-1`,
    pane: {id, type: 'document', title: 'Article', options: {id, type: 'article'}},
    params: {},
    path: id,
    payload: undefined,
    selected: false,
    siblingIndex: 0,
    maximized,
  }
}

function panes(maximizedPane: PaneData | null): Panes {
  return {
    paneDataItems: maximizedPane ? [maximizedPane] : [],
    routerPanes: [],
    resolvedPanes: [],
    maximizedPane,
    setMaximizedPane: () => undefined,
  }
}

function renderHost(documentId: string, resolvedPanes: Panes | null) {
  const structureTool = {features} as StructureToolContextValue

  return renderHook(() => useStructureDocumentEditorHost(documentId), {
    wrapper: ({children}: {children: ReactNode}) => (
      <StructureToolContext value={structureTool}>
        <ResolvedPanesContext value={resolvedPanes}>{children}</ResolvedPanesContext>
      </StructureToolContext>
    ),
  })
}

describe('useStructureDocumentEditorHost', () => {
  it('passes the structure tool features through unchanged', () => {
    const {result} = renderHost('article-1', null)

    expect(result.current.features).toBe(features)
    expect(result.current.hasMaximizedPane).toBe(false)
    expect(result.current.isMaximizedPane).toBe(false)
  })

  it('reports the maximized pane and whether it is this document', () => {
    const maximized = documentPaneData('article-1', true)

    expect(renderHost('article-1', panes(maximized)).result.current).toMatchObject({
      hasMaximizedPane: true,
      isMaximizedPane: true,
    })
    expect(renderHost('article-2', panes(maximized)).result.current).toMatchObject({
      hasMaximizedPane: true,
      isMaximizedPane: false,
    })
  })

  it('keeps the same host between renders', () => {
    const {result, rerender} = renderHost('article-1', null)
    const first = result.current
    rerender()

    expect(result.current).toBe(first)
  })
})
