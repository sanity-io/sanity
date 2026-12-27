import {ResourceProvider} from '@sanity/sdk-react'
import {act, renderHook} from '@testing-library/react'
import {type ComponentType, type ReactNode} from 'react'
import {beforeAll, describe, expect, test, vi} from 'vitest'

import {createTestProvider} from '../../../test/testUtils/TestProvider'
import {useStructureToolSetting} from '../useStructureToolSetting'

vi.unmock('../../core/store/preferences/useStudioPreference')

let TestProvider: ComponentType<{children?: ReactNode}>

beforeAll(async () => {
  TestProvider = await createTestProvider()
})

// Like the Media Library's form, which is scoped to an organization and has no project
function WithoutProject({children}: {children: ReactNode}) {
  return (
    <TestProvider>
      <ResourceProvider resource={{mediaLibraryId: 'test'}} fallback={null}>
        {children}
      </ResourceProvider>
    </TestProvider>
  )
}

describe('useStructureToolSetting under an App SDK instance without a project', () => {
  test('reads the default, and changing the setting does nothing', async () => {
    const consoleError = vi.spyOn(console, 'error')
    const {result} = renderHook(() => useStructureToolSetting('layout', 'book', 'default'), {
      wrapper: WithoutProject,
    })

    expect(result.current[0]).toBe('default')

    await act(() => result.current[1]('detail'))
    await act(() => result.current[1](null))

    expect(result.current[0]).toBe('default')
    expect(consoleError).not.toHaveBeenCalled()
  })
})
