import {PreferenceError, userPreference, userPreferenceList} from '@sanity/sdk'
import {ResourceProvider} from '@sanity/sdk-react'
import {act, renderHook} from '@testing-library/react'
import {type ComponentType, type ReactNode} from 'react'
import {EMPTY} from 'rxjs'
import {afterEach, beforeAll, describe, expect, test, vi} from 'vitest'

import {createTestProvider} from '../../../../../test/testUtils/TestProvider'
import {useStudioPreference, useStudioPreferenceList} from '../useStudioPreference'

vi.unmock('../useStudioPreference')

const PENDING_SNAPSHOT = {
  status: 'pending' as const,
  data: undefined,
  error: undefined,
  isFetching: false,
  dataUpdatedAt: undefined,
}

let TestProvider: ComponentType<{children?: ReactNode}>

beforeAll(async () => {
  TestProvider = await createTestProvider()
})

afterEach(() => {
  vi.restoreAllMocks()
})

function Wrapper({children}: {children: ReactNode}) {
  return (
    <TestProvider>
      <ResourceProvider projectId="test" dataset="test" fallback={null}>
        {children}
      </ResourceProvider>
    </TestProvider>
  )
}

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

function throwingState(error: unknown) {
  return {
    subscribe: () => () => {},
    getCurrent: (): never => {
      throw error
    },
    observable: EMPTY,
  }
}

describe('useStudioPreference', () => {
  test('reads a per-project key as unset when the instance has no project', () => {
    const {result} = renderHook(() => useStudioPreference('studio.timezone.input.doc.field'), {
      wrapper: WithoutProject,
    })

    expect(result.current.value).toBeUndefined()
    expect(result.current.status).toBe('success')
  })

  test('ignores writes to a per-project key when the instance has no project', async () => {
    const consoleError = vi.spyOn(console, 'error')
    const {result} = renderHook(() => useStudioPreference('studio.timezone.input.doc.field'), {
      wrapper: WithoutProject,
    })

    await act(() => result.current.set('Europe/Oslo'))
    await act(() => result.current.set(undefined))

    expect(result.current.value).toBeUndefined()
    expect(consoleError).not.toHaveBeenCalled()
  })

  test('still throws errors other than a key the instance cannot store', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    const error = new PreferenceError('keyNotDeclared', 'unknown key')
    vi.spyOn(userPreference, 'getState').mockReturnValue(throwingState(error))

    expect(() =>
      renderHook(() => useStudioPreference('studio.announcement.seen'), {wrapper: Wrapper}),
    ).toThrow(error)
  })

  test('omits options when refetchInterval is not provided', () => {
    const getStateSpy = vi.spyOn(userPreference, 'getState').mockReturnValue({
      subscribe: () => () => {},
      getCurrent: () => PENDING_SNAPSHOT,
      observable: EMPTY,
    })

    renderHook(() => useStudioPreference('studio.announcement.seen'), {wrapper: Wrapper})

    expect(getStateSpy).toHaveBeenCalledTimes(1)
    expect(getStateSpy).toHaveBeenCalledWith(
      expect.anything(),
      expect.any(String),
      'studio.announcement.seen',
    )
  })

  test('forwards refetchInterval and keeps the subscription stable across inline option objects', () => {
    const subscribe = vi.fn(() => () => {})
    const getStateSpy = vi.spyOn(userPreference, 'getState').mockReturnValue({
      subscribe,
      getCurrent: () => PENDING_SNAPSHOT,
      observable: EMPTY,
    })

    const {rerender} = renderHook(
      ({refetchInterval}: {refetchInterval?: number | false}) =>
        useStudioPreference('studio.announcement.seen', {refetchInterval}),
      {
        wrapper: Wrapper,
        initialProps: {refetchInterval: false as number | false | undefined},
      },
    )

    expect(getStateSpy).toHaveBeenCalledTimes(1)
    expect(getStateSpy).toHaveBeenCalledWith(
      expect.anything(),
      expect.any(String),
      'studio.announcement.seen',
      {refetchInterval: false},
    )
    expect(subscribe).toHaveBeenCalledTimes(1)

    // Re-rendering with a new inline object literal carrying the same refetchInterval must not
    // re-create the state source or re-subscribe.
    rerender({refetchInterval: false})
    expect(getStateSpy).toHaveBeenCalledTimes(1)
    expect(subscribe).toHaveBeenCalledTimes(1)

    // Changing refetchInterval creates a new state source with the updated interval.
    rerender({refetchInterval: 30_000})
    expect(getStateSpy).toHaveBeenCalledTimes(2)
    expect(getStateSpy).toHaveBeenLastCalledWith(
      expect.anything(),
      expect.any(String),
      'studio.announcement.seen',
      {refetchInterval: 30_000},
    )
  })
})

describe('useStudioPreferenceList', () => {
  test('reads a per-project key as empty and ignores writes when the instance has no project', async () => {
    const consoleError = vi.spyOn(console, 'error')
    const {result} = renderHook(() => useStudioPreferenceList('studio.vision-tool.saved-queries'), {
      wrapper: WithoutProject,
    })

    expect(result.current.items).toEqual([])
    expect(result.current.error).toBeUndefined()
    await act(() => result.current.set('query', undefined))
    await act(() => result.current.clear())

    expect(result.current.items).toEqual([])
    expect(consoleError).not.toHaveBeenCalled()
  })

  test('still throws errors other than a key the instance cannot store', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    const error = new Error('broken store')
    vi.spyOn(userPreferenceList, 'getState').mockReturnValue(throwingState(error))

    expect(() =>
      renderHook(() => useStudioPreferenceList('studio.vision-tool.saved-queries'), {
        wrapper: Wrapper,
      }),
    ).toThrow(error)
  })
})
