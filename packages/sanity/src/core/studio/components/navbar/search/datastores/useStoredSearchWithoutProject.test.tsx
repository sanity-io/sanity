import {ResourceProvider} from '@sanity/sdk-react'
import {act, renderHook} from '@testing-library/react'
import {type ComponentType, type ReactNode} from 'react'
import {beforeAll, describe, expect, test, vi} from 'vitest'

import {createTestProvider} from '../../../../../../../test/testUtils/TestProvider'
import {RECENT_SEARCH_VERSION, useStoredSearch} from './useStoredSearch'

vi.unmock('../../../../../store/preferences/useStudioPreference')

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

describe('useStoredSearch under an App SDK instance without a project', () => {
  test('has no recent searches, and saving one does nothing', async () => {
    const consoleError = vi.spyOn(console, 'error')
    const {result} = renderHook(() => useStoredSearch(), {wrapper: WithoutProject})

    expect(result.current[0]).toEqual({version: RECENT_SEARCH_VERSION, recentSearches: []})

    await act(async () => {
      result.current[1]({version: RECENT_SEARCH_VERSION, recentSearches: [{query: 'cats'}]})
    })

    expect(result.current[0]).toEqual({version: RECENT_SEARCH_VERSION, recentSearches: []})
    expect(consoleError).not.toHaveBeenCalled()
  })
})
