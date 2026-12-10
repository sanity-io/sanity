import {renderHook} from '@testing-library/react'
import {type DocumentActionProps} from 'sanity'
import {afterEach, describe, expect, it, type Mock, vi} from 'vitest'

import {createTestProvider} from '../../../../test/testUtils/TestProvider'
import {type SystemVariant} from '../../../core/variants/types'
import {structureUsEnglishLocaleBundle} from '../../i18n'
import {
  CREATE_VARIANT_PARAM,
  CREATE_VARIANT_UNPICKED,
  DOCUMENT_GROUP_INSPECTOR_NAME,
} from '../../panes/document/constants'
import {useSelectedVariant} from '../../panes/document/documentPanel/header/DocumentPanelNavigation/variants/useSelectedVariant'
import {useDocumentPane} from '../../panes/document/useDocumentPane'
import {useCreateVariantAction} from '../CreateVariantAction'

vi.mock('../../panes/document/useDocumentPane')
vi.mock(
  '../../panes/document/documentPanel/header/DocumentPanelNavigation/variants/useSelectedVariant',
)

const mockUseDocumentPane = useDocumentPane as Mock<
  () => Partial<ReturnType<typeof useDocumentPane>>
>
const mockUseSelectedVariant = useSelectedVariant as Mock<typeof useSelectedVariant>

const PROPS: DocumentActionProps = {
  id: 'book-1',
  type: 'book',
  transactionSyncLock: {enabled: false},
  draft: null,
  published: null,
  version: null,
  liveEdit: false,
  liveEditSchemaType: false,
  ready: true,
  release: undefined,
  scopeId: undefined,
  revision: undefined,
  initialValueResolved: true,
  // oxlint-disable-next-line no-deprecated -- still a required field of DocumentActionProps
  onComplete: () => undefined,
}

async function renderAction(options: {variants: boolean; variantId?: string}) {
  const openInspector = vi.fn()
  mockUseDocumentPane.mockReturnValue({openInspector})
  mockUseSelectedVariant.mockReturnValue(
    options.variantId ? ({_id: options.variantId} as SystemVariant) : undefined,
  )
  const wrapper = await createTestProvider({
    resources: [structureUsEnglishLocaleBundle],
    config: options.variants ? {beta: {variants: {enabled: true}}} : {},
  })
  const {result} = renderHook(() => useCreateVariantAction(PROPS), {wrapper})
  return {result, openInspector}
}

describe('useCreateVariantAction', () => {
  afterEach(() => {
    vi.clearAllMocks()
  })

  it('is left out without variants', async () => {
    const {result} = await renderAction({variants: false})

    expect(result.current).toBeNull()
  })

  it('opens the document inventory with the selected variant picked in its Create variant form', async () => {
    const {result, openInspector} = await renderAction({
      variants: true,
      variantId: '_.variants.alpha',
    })

    expect(result.current?.label).toBe('Create variant')
    result.current?.onHandle?.()

    expect(openInspector).toHaveBeenCalledWith(DOCUMENT_GROUP_INSPECTOR_NAME, {
      [CREATE_VARIANT_PARAM]: '_.variants.alpha',
    })
  })

  it('opens the form with no variant picked while Default is selected', async () => {
    const {result, openInspector} = await renderAction({variants: true})

    result.current?.onHandle?.()

    expect(openInspector).toHaveBeenCalledWith(DOCUMENT_GROUP_INSPECTOR_NAME, {
      [CREATE_VARIANT_PARAM]: CREATE_VARIANT_UNPICKED,
    })
  })
})
