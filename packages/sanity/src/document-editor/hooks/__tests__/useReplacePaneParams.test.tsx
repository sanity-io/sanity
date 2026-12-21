import {act, renderHook} from '@testing-library/react'
import {type ReactNode} from 'react'
import {PaneRouterContext} from 'sanity/_singletons'
import {route, RouterProvider} from 'sanity/router'
import {describe, expect, it, vi} from 'vitest'

import {
  type DocumentEditorParams,
  StandalonePaneRouterProvider,
} from '../../standalone/StandalonePaneRouterProvider'
import {usePaneRouter} from '../usePaneRouter'
import {useReplacePaneParams} from '../useReplacePaneParams'

const router = route.create('/', [route.intents('/intent')])

/** A pane router that keeps its params in the URL, as Structure's does. */
function UrlParamsPaneRouter({children}: {children: ReactNode}) {
  const paneRouter = usePaneRouter()
  const value = {
    ...paneRouter,
    createPathWithParams: (params: DocumentEditorParams) => {
      const search = new URLSearchParams()
      for (const [key, value] of Object.entries(params)) {
        if (value !== undefined) search.set(key, value)
      }
      return `/?${search}`
    },
  }
  return <PaneRouterContext value={value}>{children}</PaneRouterContext>
}

function createWrapper(
  defaultParams: DocumentEditorParams,
  onNavigate: (event: unknown) => void,
  urlParams = false,
) {
  return function Wrapper({children}: {children: ReactNode}) {
    return (
      <RouterProvider router={router} state={{}} onNavigate={onNavigate}>
        <StandalonePaneRouterProvider defaultParams={defaultParams}>
          {urlParams ? <UrlParamsPaneRouter>{children}</UrlParamsPaneRouter> : children}
        </StandalonePaneRouterProvider>
      </RouterProvider>
    )
  }
}

function usePaneParamsAndReplace() {
  return {params: usePaneRouter().params, replacePaneParams: useReplacePaneParams()}
}

describe('useReplacePaneParams', () => {
  it('sets the params of a pane whose params are not in the URL, without navigating', () => {
    const onNavigate = vi.fn()
    const {result} = renderHook(usePaneParamsAndReplace, {
      wrapper: createWrapper({inspect: 'documentGroup', createVariant: 'v1'}, onNavigate),
    })

    act(() =>
      result.current.replacePaneParams({...result.current.params, createVariant: undefined}),
    )

    expect(result.current.params).toEqual({inspect: 'documentGroup'})
    expect(onNavigate).not.toHaveBeenCalled()
  })

  it('replaces the URL of a pane whose params are in the URL', () => {
    const onNavigate = vi.fn()
    const {result} = renderHook(usePaneParamsAndReplace, {
      wrapper: createWrapper({inspect: 'documentGroup', createVariant: 'v1'}, onNavigate, true),
    })

    act(() =>
      result.current.replacePaneParams({...result.current.params, createVariant: undefined}),
    )

    expect(onNavigate).toHaveBeenCalledTimes(1)
    expect(onNavigate.mock.calls[0][0]).toMatchObject({
      path: '/?inspect=documentGroup',
      replace: true,
    })
  })
})
