import {renderHook} from '@testing-library/react'
import {type ComponentType, type PropsWithChildren} from 'react'
import {DiffViewContext} from 'sanity/_singletons'
import {describe, expect, test, vi} from 'vitest'

import {createTestProvider} from '../../../../../test/testUtils/TestProvider'
import {diffViewUsEnglishLocaleBundle} from '../../i18n'
import {type DiffViewContextValue} from '../../types/diffViewContext'
import {useCompareVersionsMenuItem} from '../useCompareVersionsMenuItem'

async function renderItem(diffView: DiffViewContextValue | null | undefined) {
  const TestProvider = await createTestProvider({resources: [diffViewUsEnglishLocaleBundle]})
  const wrapper: ComponentType<PropsWithChildren> = ({children}) => (
    <TestProvider>
      <DiffViewContext value={diffView}>{children}</DiffViewContext>
    </TestProvider>
  )

  return renderHook(() => useCompareVersionsMenuItem(), {wrapper}).result.current
}

describe('useCompareVersionsMenuItem', () => {
  test('opens Compare versions', async () => {
    const compareVersions = vi.fn()
    const item = await renderItem({navigateDiffView: vi.fn(), compareVersions})

    expect(item).toMatchObject({title: 'Compare versions', disabled: false})
    item?.action()
    expect(compareVersions).toHaveBeenCalledTimes(1)
  })

  test('is disabled with a reason when there is nothing to compare with', async () => {
    const item = await renderItem({navigateDiffView: vi.fn(), compareVersions: undefined})

    expect(item?.disabled).toEqual({
      reason: 'There are no other versions of this document to compare.',
    })
  })

  test.each([
    ['without a diff view', undefined],
    ['when the diff view is disabled', null],
  ])('is left out %s', async (_, diffView) => {
    expect(await renderItem(diffView)).toBeNull()
  })
})
