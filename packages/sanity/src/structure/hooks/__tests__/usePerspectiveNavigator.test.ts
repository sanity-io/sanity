import {renderHook} from '@testing-library/react'
import {useRouter} from 'sanity/router'
import {afterEach, beforeEach, describe, expect, it, type Mock, vi} from 'vitest'

import {useGetDefaultPerspective} from '../../../core/perspective/useGetDefaultPerspective'
import {useSetPerspective} from '../../../core/perspective/useSetPerspective'
import {useSetVariant} from '../../../core/perspective/useSetVariant'
import {useSingleDocRelease} from '../../../core/singleDocRelease/context/SingleDocReleaseProvider'
import {usePaneRouter} from '../../components/paneRouter/usePaneRouter'
import {usePerspectiveNavigator} from '../usePerspectiveNavigator'

vi.mock('../../../core/perspective/useGetDefaultPerspective', async (importOriginal) => ({
  ...(await importOriginal()),
  useGetDefaultPerspective: vi.fn(),
}))

vi.mock('../../../core/perspective/useSetPerspective', async (importOriginal) => ({
  ...(await importOriginal()),
  useSetPerspective: vi.fn(),
}))

vi.mock('../../../core/perspective/useSetVariant', async (importOriginal) => ({
  ...(await importOriginal()),
  useSetVariant: vi.fn(),
}))

vi.mock(
  '../../../core/singleDocRelease/context/SingleDocReleaseProvider',
  async (importOriginal) => ({
    ...(await importOriginal()),
    useSingleDocRelease: vi.fn(),
  }),
)

vi.mock('sanity/router', async (importOriginal) => ({
  ...(await importOriginal()),
  useRouter: vi.fn(),
}))

vi.mock('../../components/paneRouter/usePaneRouter')

const mockUseGetDefaultPerspective = useGetDefaultPerspective as Mock<
  typeof useGetDefaultPerspective
>
const mockUseSetPerspective = useSetPerspective as Mock<typeof useSetPerspective>
const mockUseSetVariant = useSetVariant as Mock<typeof useSetVariant>
const mockUseSingleDocRelease = useSingleDocRelease as Mock<typeof useSingleDocRelease>
const mockUseRouter = useRouter as Mock<() => Partial<ReturnType<typeof useRouter>>>
const mockUsePaneRouter = usePaneRouter as Mock<() => Partial<ReturnType<typeof usePaneRouter>>>

const LAPSED = '_.variants.lapsed'

const setGlobalVariant = vi.fn()
const setParams = vi.fn()

function renderNavigator(options: {
  params: Record<string, string | undefined>
  variantParam?: string
}) {
  mockUsePaneRouter.mockReturnValue({params: options.params, setParams})
  mockUseRouter.mockReturnValue({
    stickyParams: options.variantParam ? {variant: options.variantParam} : {},
  })
  return renderHook(() => usePerspectiveNavigator()).result.current
}

describe('usePerspectiveNavigator', () => {
  beforeEach(() => {
    mockUseGetDefaultPerspective.mockReturnValue('drafts')
    mockUseSetPerspective.mockReturnValue(vi.fn())
    mockUseSetVariant.mockReturnValue(setGlobalVariant)
    mockUseSingleDocRelease.mockReturnValue({onSetScheduledDraftPerspective: vi.fn()})
  })

  afterEach(() => {
    vi.clearAllMocks()
  })

  describe('setVariant', () => {
    it('picks the variant for this pane only, leaving the navbar as it is', () => {
      const {setVariant} = renderNavigator({params: {view: 'form'}})

      setVariant({variantId: LAPSED})

      expect(setGlobalVariant).not.toHaveBeenCalled()
      expect(setParams).toHaveBeenCalledTimes(1)
      expect(setParams).toHaveBeenCalledWith(
        {view: 'form', localVariant: 'variant:lapsed'},
        undefined,
      )
    })

    it('starts from the navbar selection and closes the open scheduled draft in one navigation', () => {
      const {setVariant} = renderNavigator({
        params: {view: 'form', scheduledDraft: 'rNovember'},
        variantParam: 'language:Fr12',
      })

      setVariant({variantId: LAPSED})

      expect(setParams).toHaveBeenCalledTimes(1)
      expect(setParams).toHaveBeenCalledWith(
        {view: 'form', localVariant: 'language:Fr12,variant:lapsed'},
        undefined,
      )
    })

    it('holds Default for this pane while the navbar has a variant', () => {
      const {setVariant} = renderNavigator({
        params: {scheduledDraft: 'rNovember'},
        variantParam: 'variant:lapsed',
      })

      setVariant({variantId: undefined})

      expect(setParams).toHaveBeenCalledWith({localVariant: '-'}, undefined)
    })

    it('follows the navbar again when the pane picks the navbar variant', () => {
      const {setVariant} = renderNavigator({
        params: {view: 'form', localVariant: 'variant:loyal'},
        variantParam: 'variant:lapsed',
      })

      setVariant({variantId: LAPSED})

      expect(setParams).toHaveBeenCalledWith({view: 'form'}, undefined)
    })

    it('still moves the navbar perspective when a version is picked with the variant', () => {
      const {setVariant} = renderNavigator({params: {scheduledDraft: 'rNovember'}})

      setVariant({variantId: LAPSED, perspective: 'published'})

      expect(setParams).toHaveBeenCalledWith(
        {localVariant: 'variant:lapsed'},
        {excludedPerspectives: '', perspective: 'published'},
      )
    })
  })
})
