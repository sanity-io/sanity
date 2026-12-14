import {act, renderHook} from '@testing-library/react'
import {afterEach, describe, expect, test, vi} from 'vitest'

import {useElementRect} from '../useElementRect'
import {useElementSize} from '../useElementSize'
import {installFakeResizeObserver} from './fakeBrowserApis'

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('useElementSize', () => {
  test('is null until the element is measured, and for no element', () => {
    installFakeResizeObserver()
    const element = document.createElement('div')

    expect(renderHook(() => useElementSize(null)).result.current).toBeNull()
    expect(renderHook(() => useElementSize(element)).result.current).toBeNull()
  })

  test('reports the content and border box of the element', () => {
    const observer = installFakeResizeObserver()
    const element = document.createElement('div')
    const {result} = renderHook(() => useElementSize(element))

    act(() =>
      observer.resize(element, {width: 100, height: 40, borderWidth: 102, borderHeight: 42}),
    )

    expect(result.current).toMatchObject({
      content: {width: 100, height: 40},
      border: {width: 102, height: 42},
    })
  })

  test('shares one observer between hooks watching the same element', () => {
    const observer = installFakeResizeObserver()
    const element = document.createElement('div')
    const first = renderHook(() => useElementSize(element))
    const second = renderHook(() => useElementSize(element))

    expect(observer.activeObservers()).toBe(1)

    act(() => observer.resize(element, {width: 10, height: 20}))
    expect(first.result.current?.content).toEqual({width: 10, height: 20})
    expect(second.result.current?.content).toEqual({width: 10, height: 20})

    first.unmount()
    expect(observer.activeObservers()).toBe(1)
    second.unmount()
    expect(observer.activeObservers()).toBe(0)
  })

  test('watches the new element when it changes', () => {
    const observer = installFakeResizeObserver()
    const a = document.createElement('div')
    const b = document.createElement('div')
    const {result, rerender} = renderHook(({element}) => useElementSize(element), {
      initialProps: {element: a},
    })

    rerender({element: b})
    act(() => observer.resize(a, {width: 1, height: 1}))
    expect(result.current).toBeNull()

    act(() => observer.resize(b, {width: 5, height: 6}))
    expect(result.current?.content).toEqual({width: 5, height: 6})
  })
})

describe('useElementRect', () => {
  test('reports the content rect of the element', () => {
    const observer = installFakeResizeObserver()
    const element = document.createElement('div')
    const {result} = renderHook(() => useElementRect(element))
    expect(result.current).toBeNull()

    act(() => observer.resize(element, {width: 30, height: 20}))

    expect(result.current).toMatchObject({width: 30, height: 20, right: 30, bottom: 20})
  })
})
