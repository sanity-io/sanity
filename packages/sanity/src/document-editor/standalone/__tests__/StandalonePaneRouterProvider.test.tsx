import {act, render, renderHook, screen} from '@testing-library/react'
import {type ReactNode, useState} from 'react'
import {route, RouterProvider} from 'sanity/router'
import {describe, expect, it, vi} from 'vitest'

import {usePaneRouter} from '../../hooks/usePaneRouter'
import {
  type DocumentEditorParams,
  StandalonePaneRouterProvider,
  type StandalonePaneRouterProviderProps,
  useStandalonePaneParams,
} from '../StandalonePaneRouterProvider'

const router = route.create('/', [route.intents('/intent')])

function createWrapper(
  props: Omit<StandalonePaneRouterProviderProps, 'children'> = {},
  onNavigate: (event: unknown) => void = () => {},
) {
  return function Wrapper({children}: {children: ReactNode}) {
    return (
      <RouterProvider router={router} state={{}} onNavigate={onNavigate}>
        <StandalonePaneRouterProvider {...props}>{children}</StandalonePaneRouterProvider>
      </RouterProvider>
    )
  }
}

describe('useStandalonePaneParams', () => {
  it('keeps the params in state, starting from the default params', () => {
    const onParamsChange = vi.fn()
    const {result} = renderHook(() =>
      useStandalonePaneParams({defaultParams: {inspect: 'validation'}, onParamsChange}),
    )

    expect(result.current[0]).toEqual({inspect: 'validation'})

    act(() => result.current[1]({inspect: undefined, rev: 'r1'}))

    expect(result.current[0]).toEqual({rev: 'r1'})
    expect(onParamsChange).toHaveBeenCalledWith({rev: 'r1'})
  })

  it('reads controlled params and reports changes without applying them', () => {
    const onParamsChange = vi.fn()
    const {result, rerender} = renderHook(
      ({params}: {params: DocumentEditorParams}) =>
        useStandalonePaneParams({params, onParamsChange}),
      {initialProps: {params: {view: 'preview'}}},
    )

    act(() => result.current[1]({view: 'form'}))

    expect(onParamsChange).toHaveBeenCalledWith({view: 'form'})
    expect(result.current[0]).toEqual({view: 'preview'})

    rerender({params: {view: 'form'}})
    expect(result.current[0]).toEqual({view: 'form'})
  })

  it('keeps the identity of the setter when the change callback changes', () => {
    const {result, rerender} = renderHook(
      ({onParamsChange}: {onParamsChange: () => void}) => useStandalonePaneParams({onParamsChange}),
      {initialProps: {onParamsChange: () => {}}},
    )
    const setParams = result.current[1]
    const nextOnParamsChange = vi.fn()

    rerender({onParamsChange: nextOnParamsChange})
    act(() => result.current[1]({rev: 'r2'}))

    expect(result.current[1]).toBe(setParams)
    expect(nextOnParamsChange).toHaveBeenCalledWith({rev: 'r2'})
  })
})

describe('StandalonePaneRouterProvider', () => {
  it('sets and reads uncontrolled params through the pane router', () => {
    const {result} = renderHook(() => usePaneRouter(), {
      wrapper: createWrapper({defaultParams: {since: 'r0'}}),
    })

    expect(result.current.params).toEqual({since: 'r0'})

    act(() => result.current.setParams({...result.current.params, inspect: 'history'}))
    expect(result.current.params).toEqual({since: 'r0', inspect: 'history'})

    act(() => result.current.setView('preview'))
    expect(result.current.params).toEqual({since: 'r0', inspect: 'history', view: 'preview'})

    act(() => result.current.setView(null))
    expect(result.current.params).toEqual({since: 'r0', inspect: 'history'})
  })

  it('renders controlled params and lets the tool apply the changes', () => {
    function ControlledHarness() {
      const [params, setParams] = useState<DocumentEditorParams>({inspect: 'validation'})
      const Wrapper = createWrapper({params, onParamsChange: setParams})
      return (
        <Wrapper>
          <ParamsReader />
        </Wrapper>
      )
    }

    function ParamsReader() {
      const {params, setParams} = usePaneRouter()
      return (
        <button type="button" onClick={() => setParams({inspect: 'history'})}>
          {params?.inspect}
        </button>
      )
    }

    render(<ControlledHarness />)

    expect(screen.getByRole('button')).toHaveTextContent('validation')
    act(() => screen.getByRole('button').click())
    expect(screen.getByRole('button')).toHaveTextContent('history')
  })

  it('navigates sticky params with the studio router', () => {
    const onNavigate = vi.fn()
    const {result} = renderHook(() => usePaneRouter(), {
      wrapper: createWrapper({}, onNavigate),
    })

    act(() => result.current.setParams({rev: 'r1'}, {displayInlineChanges: 'true'}))

    expect(result.current.params).toEqual({rev: 'r1'})
    expect(onNavigate).toHaveBeenCalledTimes(1)
    expect(onNavigate.mock.calls[0][0]).toMatchObject({path: '/?displayInlineChanges=true'})
  })

  it('has no pane navigation, and closing calls onClose', () => {
    const onClose = vi.fn()
    const {result} = renderHook(() => usePaneRouter(), {wrapper: createWrapper({onClose})})

    expect(result.current.BackLink).toBeUndefined()
    expect(result.current.hasGroupSiblings).toBe(false)
    expect(result.current.routerPanesState).toEqual([])

    act(() => {
      result.current.closeCurrent()
      result.current.duplicateCurrent()
      result.current.replaceCurrent({id: 'other'})
    })
    expect(onClose).not.toHaveBeenCalled()

    act(() => result.current.closeCurrentAndAfter())
    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('links child documents with the edit intent', () => {
    function ChildLinkHarness() {
      const {ChildLink} = usePaneRouter()
      return (
        <ChildLink childId="drafts.author-1" childParameters={{type: 'author'}}>
          Author
        </ChildLink>
      )
    }

    render(<ChildLinkHarness />, {wrapper: createWrapper()})

    expect(screen.getByRole('link', {name: 'Author'})).toHaveAttribute(
      'href',
      '/intent/edit/type=author;id=author-1/',
    )
  })
})
