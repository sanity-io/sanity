import {render, screen} from '@testing-library/react'
import {act, Activity, type ReactNode, Suspense} from 'react'
import {
  HasUsedScheduledPublishingPromiseContext,
  ScheduledPublishingModePromiseContext,
} from 'sanity/_singletons'
import {route, RouterProvider} from 'sanity/router'
import {beforeEach, describe, expect, test, vi} from 'vitest'

import {createTestProvider} from '../../../../../test/testUtils/TestProvider'
import {type ScheduledPublishingMode} from '../../../scheduledPublishing/contexts/types'
import {NavigatedToScheduledPublishingTool} from '../../__telemetry__/scheduledPublishing.telemetry'
import Tool from '../Tool'

const mockLog = vi.fn()
vi.mock('@sanity/telemetry/react', () => ({
  useTelemetry: vi.fn(() => ({log: mockLog})),
}))

function settled<T>(value: T) {
  return Object.assign(Promise.resolve(value), {status: 'fulfilled' as const, value})
}

// The same routes the plugin declares for the tool
const toolRouter = route.create('/', [
  route.intents('/intent'),
  route.create('/state/:state'),
  route.create('/date/:date'),
])

async function renderTool(
  routerState: Record<string, unknown>,
  {hasUsed = true}: {hasUsed?: boolean} = {},
) {
  const TestProvider = await createTestProvider()
  const onNavigate = vi.fn()
  const modePromise = settled<ScheduledPublishingMode>('default')
  const hasUsedPromise = settled(hasUsed)

  const ui = (mode: 'visible' | 'hidden'): ReactNode => (
    <TestProvider>
      <RouterProvider router={toolRouter} state={routerState} onNavigate={onNavigate}>
        <ScheduledPublishingModePromiseContext value={modePromise}>
          <HasUsedScheduledPublishingPromiseContext value={hasUsedPromise}>
            <Activity mode={mode}>
              <Suspense fallback={null}>
                <Tool />
              </Suspense>
            </Activity>
          </HasUsedScheduledPublishingPromiseContext>
        </ScheduledPublishingModePromiseContext>
      </RouterProvider>
    </TestProvider>
  )

  let rerender: ReturnType<typeof render>['rerender'] | undefined
  await act(async () => {
    rerender = render(ui('visible')).rerender
  })

  const setActivityMode = async (mode: 'visible' | 'hidden') => {
    // oxlint-disable-next-line testing-library/no-unnecessary-act -- the tool reads the mode with `use()`
    await act(async () => {
      rerender?.(ui(mode))
    })
  }

  return {onNavigate, setActivityMode}
}

function navigationLogs() {
  return mockLog.mock.calls.filter(([event]) => event === NavigatedToScheduledPublishingTool)
}

describe('scheduled publishing tool', () => {
  beforeEach(() => {
    mockLog.mockClear()
  })

  test('renders a known schedule state from the url', async () => {
    const {onNavigate} = await renderTool({state: 'succeeded'})

    expect(screen.getAllByText(/Completed/).length).toBeGreaterThan(0)
    expect(onNavigate).not.toHaveBeenCalled()
  })

  test('falls back to the first filter for an unknown schedule state in the url', async () => {
    const {onNavigate} = await renderTool({state: 'not-a-schedule-state'})

    expect(onNavigate).toHaveBeenCalledWith(expect.objectContaining({path: '/state/scheduled'}))
  })

  test('falls back to the first filter for a date in the url that does not parse', async () => {
    const {onNavigate} = await renderTool({date: 'not-a-date'})

    expect(onNavigate).toHaveBeenCalledWith(expect.objectContaining({path: '/state/scheduled'}))
  })

  test('logs one navigation event when the tool mounts', async () => {
    await renderTool({state: 'scheduled'})

    expect(navigationLogs()).toEqual([[NavigatedToScheduledPublishingTool]])
  })

  test('logs one navigation event per mount when the tool is hidden and shown again', async () => {
    const {setActivityMode} = await renderTool({state: 'scheduled'})

    await setActivityMode('hidden')
    await setActivityMode('visible')

    expect(navigationLogs()).toHaveLength(1)
  })

  test('logs no navigation event when the tool is not enabled for the dataset', async () => {
    await renderTool({state: 'scheduled'}, {hasUsed: false})

    expect(navigationLogs()).toEqual([])
  })
})
