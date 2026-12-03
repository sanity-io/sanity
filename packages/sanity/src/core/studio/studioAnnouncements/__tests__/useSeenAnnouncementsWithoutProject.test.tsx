import {ResourceProvider} from '@sanity/sdk-react'
import {act, renderHook} from '@testing-library/react'
import {type ComponentType, type ReactNode} from 'react'
import {beforeAll, describe, expect, test, vi} from 'vitest'

import {createTestProvider} from '../../../../../test/testUtils/TestProvider'
import {useSeenAnnouncements} from '../useSeenAnnouncements'

vi.unmock('../../../store/preferences/useStudioPreference')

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

describe('useSeenAnnouncements under an App SDK instance without a project', () => {
  test('has seen no announcements, and marking one as seen does nothing', async () => {
    const consoleError = vi.spyOn(console, 'error')
    const {result} = renderHook(() => useSeenAnnouncements(), {wrapper: WithoutProject})

    expect(result.current[0]).toEqual([])

    await act(async () => {
      result.current[1](['announcement1'])
    })

    expect(result.current[0]).toEqual([])
    expect(consoleError).not.toHaveBeenCalled()
  })
})
