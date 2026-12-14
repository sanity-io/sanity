import {renderHook} from '@testing-library/react'
import {type ReactNode} from 'react'
import {PaneSetVariantContext} from 'sanity/_singletons'
import {beforeEach, describe, expect, it, vi} from 'vitest'

import {variantAlphaAudience} from '../../variants/__fixtures__/variants.fixture'
import {getVariantStickyParams, useSetVariant} from '../useSetVariant'

const mockNavigate = vi.fn()

const mockRouter = {
  navigate: mockNavigate,
  stickyParams: {} as {variant?: string},
}

vi.mock('sanity/router', () => ({
  useRouter: vi.fn(() => mockRouter),
}))

vi.mock('../useGetDefaultPerspective', () => ({
  useGetDefaultPerspective: vi.fn(() => 'drafts'),
}))

describe('useSetVariant', () => {
  beforeEach(() => {
    mockNavigate.mockClear()
    mockRouter.stickyParams = {}
  })

  it('sets the variant sticky param without touching the perspective', () => {
    const {result} = renderHook(() => useSetVariant())

    result.current({variantId: variantAlphaAudience._id})

    expect(mockNavigate).toHaveBeenCalledWith({
      stickyParams: {
        variant: 'variant:alpha-audience',
      },
    })
  })

  it('updates one type and keeps the other', () => {
    mockRouter.stickyParams = {variant: 'language:Fr12'}
    const {result} = renderHook(() => useSetVariant())

    result.current({variantId: variantAlphaAudience._id})

    expect(mockNavigate).toHaveBeenCalledWith({
      stickyParams: {
        variant: 'language:Fr12,variant:alpha-audience',
      },
    })
  })

  it('clears one type and keeps the other', () => {
    mockRouter.stickyParams = {variant: 'language:Fr12,variant:alpha-audience'}
    const {result} = renderHook(() => useSetVariant())

    result.current({type: 'language', variantId: undefined})

    expect(mockNavigate).toHaveBeenCalledWith({
      stickyParams: {
        variant: 'variant:alpha-audience',
      },
    })
  })

  it('removes the sticky param after each selected type is cleared', () => {
    mockRouter.stickyParams = {variant: 'language:Fr12,variant:alpha-audience'}
    const {result} = renderHook(() => useSetVariant())

    result.current({type: 'language', variantId: undefined})
    mockRouter.stickyParams = {variant: 'variant:alpha-audience'}
    result.current({variantId: undefined})

    expect(mockNavigate).toHaveBeenNthCalledWith(1, {
      stickyParams: {
        variant: 'variant:alpha-audience',
      },
    })
    expect(mockNavigate).toHaveBeenNthCalledWith(2, {
      stickyParams: {
        variant: null,
      },
    })
  })

  it('clears the variant sticky param when no variant is provided', () => {
    const {result} = renderHook(() => useSetVariant())

    result.current({variantId: undefined})

    expect(mockNavigate).toHaveBeenCalledWith({
      stickyParams: {
        variant: null,
      },
    })
  })

  it('sets the variant and perspective sticky params in a single navigation', () => {
    const {result} = renderHook(() => useSetVariant())

    result.current({variantId: variantAlphaAudience._id, perspective: 'published'})

    expect(mockNavigate).toHaveBeenCalledTimes(1)
    expect(mockNavigate).toHaveBeenCalledWith({
      stickyParams: {
        variant: 'variant:alpha-audience',
        excludedPerspectives: null,
        perspective: 'published',
      },
    })
  })

  it('clears the perspective sticky param when the perspective is the default perspective', () => {
    const {result} = renderHook(() => useSetVariant())

    result.current({variantId: variantAlphaAudience._id, perspective: 'drafts'})

    expect(mockNavigate).toHaveBeenCalledWith({
      stickyParams: {
        variant: 'variant:alpha-audience',
        excludedPerspectives: null,
        perspective: '',
      },
    })
  })

  it('sets a release id as the perspective sticky param', () => {
    const {result} = renderHook(() => useSetVariant())

    result.current({variantId: variantAlphaAudience._id, perspective: 'rSomeRelease'})

    expect(mockNavigate).toHaveBeenCalledWith({
      stickyParams: {
        variant: 'variant:alpha-audience',
        excludedPerspectives: null,
        perspective: 'rSomeRelease',
      },
    })
  })
})

describe('getVariantStickyParams', () => {
  it('applies the selection to the given variant param without navigating', () => {
    expect(
      getVariantStickyParams(
        {variantId: variantAlphaAudience._id, perspective: 'drafts'},
        'language:Fr12',
        'drafts',
      ),
    ).toEqual({
      variant: 'language:Fr12,variant:alpha-audience',
      excludedPerspectives: null,
      perspective: '',
    })
    expect(
      getVariantStickyParams({variantId: undefined}, 'variant:alpha-audience', 'drafts'),
    ).toEqual({variant: null})
  })

  describe('inside a document pane', () => {
    const setPaneVariant = vi.fn()
    const wrapper = ({children}: {children: ReactNode}) => (
      <PaneSetVariantContext.Provider value={setPaneVariant}>
        {children}
      </PaneSetVariantContext.Provider>
    )

    beforeEach(() => {
      setPaneVariant.mockClear()
    })

    it('sends the pick to the pane, so the navbar variant and the list grouping stay', () => {
      const {result} = renderHook(() => useSetVariant(), {wrapper})

      // As the document inventory does after creating a variant version
      result.current({variantId: variantAlphaAudience._id, perspective: 'drafts'})

      expect(setPaneVariant).toHaveBeenCalledWith({
        variantId: variantAlphaAudience._id,
        perspective: 'drafts',
      })
      expect(mockNavigate).not.toHaveBeenCalled()
    })

    it('sets the studio-wide variant when asked for the global scope', () => {
      const {result} = renderHook(() => useSetVariant(), {wrapper})

      result.current({variantId: undefined, scope: 'global'})

      expect(setPaneVariant).not.toHaveBeenCalled()
      expect(mockNavigate).toHaveBeenCalledWith({stickyParams: {variant: null}})
    })

    it('sets the studio-wide variant when the pick navigates elsewhere', () => {
      const {result} = renderHook(() => useSetVariant(), {wrapper})

      result.current({variantId: variantAlphaAudience._id, state: {panes: []}})

      expect(setPaneVariant).not.toHaveBeenCalled()
      expect(mockNavigate).toHaveBeenCalledWith({
        state: {panes: []},
        stickyParams: {variant: 'variant:alpha-audience'},
      })
    })
  })
})
