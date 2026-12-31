import {act, renderHook} from '@testing-library/react'
import {type RouterState, type SearchParam} from 'sanity/router'
import {describe, expect, it, vi} from 'vitest'

import {type PresentationNavigateOptions} from '../types'
import {useParams} from '../useParams'

const routerState = {
  id: 'book-1',
  type: 'book',
  _searchParams: [
    ['perspective', 'drafts'],
    ['preview', '/index'],
    ['viewport', 'mobile'],
    ['changesInspectorTab', 'review'],
    ['comment', 'comment-1'],
    ['unrecognised', 'dropped'],
  ] satisfies SearchParam[],
}

const initialPreviewUrl = new URL('https://example.com')
const allowOrigins = [new URLPattern('https://example.com')]

function navigate(options: PresentationNavigateOptions): SearchParam[] {
  const routerNavigate = vi.fn()

  const {result} = renderHook(() =>
    useParams({
      initialPreviewUrl,
      allowOrigins,
      routerNavigate,
      routerState,
      routerSearchParams: Object.fromEntries(routerState._searchParams),
      frameStateRef: {current: {title: undefined, url: undefined}},
    }),
  )

  act(() => result.current.navigate(options))

  const [nextRouterState] = routerNavigate.mock.calls[0] as [RouterState]
  return nextRouterState._searchParams ?? []
}

function renderParams(preview?: string, patterns: URLPattern[] = allowOrigins) {
  const routerSearchParams: Record<string, string> = preview === undefined ? {} : {preview}
  const {result} = renderHook(() =>
    useParams({
      initialPreviewUrl,
      allowOrigins: patterns,
      routerNavigate: vi.fn(),
      routerState: {
        ...routerState,
        _searchParams: preview === undefined ? [] : [['preview', preview]],
      },
      routerSearchParams,
      frameStateRef: {current: {title: undefined, url: undefined}},
    }),
  )

  return result.current.params
}

function definedParams(searchParams: SearchParam[]): Record<string, string> {
  return Object.fromEntries(searchParams.filter(([, value]) => value !== undefined))
}

describe('useParams', () => {
  it('maintains presentation and document pane params when the document is unchanged', () => {
    const searchParams = navigate({state: {id: 'book-1', type: 'book'}})

    expect(definedParams(searchParams)).toEqual({
      perspective: 'drafts',
      preview: '/index',
      viewport: 'mobile',
      changesInspectorTab: 'review',
      comment: 'comment-1',
    })
  })

  it('drops document pane params when navigating to another document', () => {
    const searchParams = navigate({state: {id: 'book-2', type: 'book'}})

    expect(definedParams(searchParams)).toEqual({
      perspective: 'drafts',
      preview: '/index',
      viewport: 'mobile',
    })
  })

  it('lets explicit params override the maintained ones', () => {
    const searchParams = navigate({
      state: {id: 'book-1', type: 'book'},
      params: {changesInspectorTab: 'history', viewport: 'desktop'},
    })

    expect(definedParams(searchParams)).toMatchObject({
      changesInspectorTab: 'history',
      viewport: 'desktop',
    })
  })

  it('records maintained keys with no current value as undefined', () => {
    const searchParams = navigate({state: {id: 'book-1', type: 'book'}})

    expect(searchParams).toContainEqual(['inspect', undefined])
  })

  it('keeps valid relative and allowed absolute preview search params', () => {
    expect(renderParams('/articles/hello').preview).toBe('/articles/hello')
    expect(renderParams('https://example.com/articles/hello').preview).toBe(
      'https://example.com/articles/hello',
    )
    expect(
      renderParams('http://localhost:3333/draft', [
        ...allowOrigins,
        new URLPattern('http://localhost:*'),
      ]).preview,
    ).toBe('http://localhost:3333/draft')
  })

  it.each([
    'https://evil.com/phish',
    '//evil.com/phish',
    'javascript:alert(1)',
    'JAVASCRIPT:alert(1)',
    'data:text/html,<script>alert(1)</script>',
    'blob:https://example.com/550e8400-e29b-41d4-a716-446655440000',
    'http://[invalid',
  ])('falls back to initialPreviewUrl when preview search param is %s', (untrustedPreview) => {
    expect(renderParams(untrustedPreview).preview).toBe(initialPreviewUrl.toString())
  })

  it('falls back to initialPreviewUrl when preview search param is absent', () => {
    expect(renderParams(undefined).preview).toBe(initialPreviewUrl.toString())
  })
})
