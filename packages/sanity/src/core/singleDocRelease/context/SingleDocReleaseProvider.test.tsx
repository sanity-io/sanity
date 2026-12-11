import {renderHook} from '@testing-library/react'
import {type ContextType, type ReactNode} from 'react'
import {PaneRouterContext} from 'sanity/_singletons'
import {describe, expect, it, vi} from 'vitest'

import {SingleDocReleaseProvider, useSingleDocRelease} from './SingleDocReleaseProvider'

type PaneRouterValue = ContextType<typeof PaneRouterContext>

function createPaneRouter(
  params: PaneRouterValue['params'],
  setParams: PaneRouterValue['setParams'],
): PaneRouterValue {
  return {
    index: 0,
    groupIndex: 0,
    siblingIndex: 0,
    params,
    hasGroupSiblings: false,
    groupLength: 1,
    routerPanesState: [[{id: 'book', params}]],
    ChildLink: () => null,
    ReferenceChildLink: () => null,
    handleEditReference: vi.fn(),
    ParameterizedLink: () => null,
    replaceCurrent: vi.fn(),
    closeCurrent: vi.fn(),
    closeCurrentAndAfter: vi.fn(),
    duplicateCurrent: vi.fn(),
    setView: vi.fn(),
    setParams,
    setPayload: vi.fn(),
    createPathWithParams: () => '',
    navigateIntent: vi.fn(),
  }
}

describe('useSingleDocRelease', () => {
  it('uses the callback of a mounted provider instead of the pane router', () => {
    const onSetScheduledDraftPerspective = vi.fn()
    const setParams = vi.fn()
    const paneRouter = createPaneRouter({}, setParams)

    const {result} = renderHook(useSingleDocRelease, {
      wrapper: ({children}: {children: ReactNode}) => (
        <PaneRouterContext value={paneRouter}>
          {/* oxlint-disable-next-line typescript/no-deprecated -- a mounted provider must still win */}
          <SingleDocReleaseProvider onSetScheduledDraftPerspective={onSetScheduledDraftPerspective}>
            {children}
          </SingleDocReleaseProvider>
        </PaneRouterContext>
      ),
    })

    result.current.onSetScheduledDraftPerspective('rScheduled')

    expect(onSetScheduledDraftPerspective).toHaveBeenCalledWith('rScheduled')
    expect(setParams).not.toHaveBeenCalled()
  })

  it('sets the scheduledDraft param and clears the sticky perspective through the pane router', () => {
    const setParams = vi.fn()
    let paneRouter = createPaneRouter({inspect: 'sanity/structure/history'}, setParams)

    const {result, rerender} = renderHook(useSingleDocRelease, {
      wrapper: ({children}: {children: ReactNode}) => (
        <PaneRouterContext value={paneRouter}>{children}</PaneRouterContext>
      ),
    })

    result.current.onSetScheduledDraftPerspective('rScheduled')

    expect(setParams).toHaveBeenLastCalledWith(
      {inspect: 'sanity/structure/history', scheduledDraft: 'rScheduled'},
      {perspective: ''},
    )

    paneRouter = createPaneRouter({view: 'preview'}, setParams)
    rerender()
    result.current.onSetScheduledDraftPerspective('rOther')

    expect(setParams).toHaveBeenLastCalledWith(
      {view: 'preview', scheduledDraft: 'rOther'},
      {perspective: ''},
    )
  })

  it('does nothing outside a pane router', () => {
    const {result} = renderHook(useSingleDocRelease)

    expect(() => result.current.onSetScheduledDraftPerspective('rScheduled')).not.toThrow()
  })
})
