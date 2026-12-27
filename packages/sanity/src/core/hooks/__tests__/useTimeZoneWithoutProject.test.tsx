import {ResourceProvider} from '@sanity/sdk-react'
import {act, renderHook} from '@testing-library/react'
import {type ComponentType, type ReactNode} from 'react'
import {beforeAll, describe, expect, test, vi} from 'vitest'

import {createTestProvider} from '../../../../test/testUtils/TestProvider'
import {useTimeZone} from '../useTimeZone'

vi.unmock('../../store/preferences/useStudioPreference')

let TestProvider: ComponentType<{children?: ReactNode}>

beforeAll(async () => {
  TestProvider = await createTestProvider()
})

// Like the Media Library's form, which is scoped to an organization and has no project, so the
// time zone preference, stored per project, has nowhere to be stored
function WithoutProject({children}: {children: ReactNode}) {
  return (
    <TestProvider>
      <ResourceProvider resource={{mediaLibraryId: 'test'}} fallback={null}>
        {children}
      </ResourceProvider>
    </TestProvider>
  )
}

describe('useTimeZone under an App SDK instance without a project', () => {
  test('keeps the selected time zone when the date moves to another day', async () => {
    const {result, rerender} = renderHook(
      ({relativeDate}: {relativeDate: Date}) =>
        useTimeZone({type: 'input', id: 'test123.publishedAt', relativeDate}),
      {wrapper: WithoutProject, initialProps: {relativeDate: new Date('2021-03-20T12:00:00Z')}},
    )

    const oslo = result.current.allTimeZones.find((tz) => tz.name === 'Europe/Oslo')!
    await act(async () => {
      result.current.setTimeZone(oslo)
    })
    expect(result.current.timeZone.name).toBe('Europe/Oslo')
    expect(result.current.timeZone.offset).toBe('+1')

    // Across the switch to daylight saving time, so the zone list is rebuilt with new offsets
    rerender({relativeDate: new Date('2021-03-30T12:00:00Z')})

    expect(result.current.timeZone.name).toBe('Europe/Oslo')
    expect(result.current.timeZone.offset).toBe('+2')
  })
})
