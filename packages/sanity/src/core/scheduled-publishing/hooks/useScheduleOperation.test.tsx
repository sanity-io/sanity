import {act, renderHook} from '@testing-library/react'
import {beforeEach, describe, expect, it, vi} from 'vitest'

import {createMockSanityClientAsClient} from '../../../../test/mocks/mockSanityClient'
import {createTestProvider} from '../../../../test/testUtils/TestProvider'
import {type Schedule} from '../types'
import useScheduleOperation from './useScheduleOperation'

const mockLog = vi.fn()
vi.mock('@sanity/telemetry/react', () => ({
  useTelemetry: vi.fn(() => ({log: mockLog})),
}))

const SCHEDULES_URL = '/schedules/mock-project-id/mock-data-set'

function createSchedule(id: string): Schedule {
  return {
    author: 'author-id',
    action: 'publish',
    createdAt: '2024-12-01T10:00:00Z',
    dataset: 'mock-data-set',
    description: '',
    documents: [{documentId: `document-${id}`, documentType: 'article'}],
    executeAt: '2024-12-31T10:00:00Z',
    id,
    name: 'Schedule',
    projectId: 'mock-project-id',
    state: 'scheduled',
    stateReason: '',
  }
}

/**
 * Renders the hook against a mock client that answers every schedules API request with 200,
 * except the request URLs listed in `failingUrls`, which are answered with 500.
 */
async function renderScheduleOperation(
  source: 'document_action' | 'tool',
  failingUrls: string[] = [],
) {
  const requests: {url: string; method: string}[] = []
  const client = createMockSanityClientAsClient({
    requestCallback: ({url, method}) => {
      if (!url.startsWith(SCHEDULES_URL)) return undefined
      requests.push({url, method})
      return failingUrls.includes(url)
        ? {statusCode: 500, data: 'Internal server error'}
        : {statusCode: 200, data: {executeAt: '2024-12-31T10:00:00Z'}}
    },
  })
  const wrapper = await createTestProvider({client})
  const {result} = renderHook(() => useScheduleOperation(source), {wrapper})
  return {requests, result}
}

function eventLogs(name: string) {
  return mockLog.mock.calls.filter(([event]) => event.name === name)
}

describe('useScheduleOperation telemetry', () => {
  beforeEach(() => {
    mockLog.mockClear()
  })

  it('logs a created schedule after the schedules API creates it', async () => {
    const {requests, result} = await renderScheduleOperation('document_action')

    await act(async () => {
      await result.current.createSchedule({date: '2024-12-31T10:00:00Z', documentId: 'doc'})
    })

    expect(requests).toEqual([{method: 'POST', url: SCHEDULES_URL}])
    expect(mockLog).toHaveBeenCalledTimes(1)
    expect(mockLog).toHaveBeenCalledWith(
      expect.objectContaining({name: 'Scheduled Publishing Schedule Created'}),
      {source: 'document_action'},
    )
  })

  it('logs nothing when creating a schedule fails', async () => {
    const {result} = await renderScheduleOperation('document_action', [SCHEDULES_URL])

    await act(async () => {
      await result.current.createSchedule({date: '2024-12-31T10:00:00Z', documentId: 'doc'})
    })

    expect(mockLog).not.toHaveBeenCalled()
  })

  it('logs a rescheduled schedule after the schedules API updates it', async () => {
    const {result} = await renderScheduleOperation('tool')

    await act(async () => {
      await result.current.updateSchedule({date: '2025-01-15T12:00:00Z', scheduleId: 'a'})
    })

    expect(mockLog).toHaveBeenCalledTimes(1)
    expect(mockLog).toHaveBeenCalledWith(
      expect.objectContaining({name: 'Scheduled Publishing Schedule Rescheduled'}),
      {source: 'tool'},
    )
  })

  it('logs nothing when rescheduling fails', async () => {
    const {result} = await renderScheduleOperation('tool', [`${SCHEDULES_URL}/a`])

    await act(async () => {
      await result.current.updateSchedule({date: '2025-01-15T12:00:00Z', scheduleId: 'a'})
    })

    expect(mockLog).not.toHaveBeenCalled()
  })

  it('logs one deleted schedule after the schedules API deletes it', async () => {
    const {result} = await renderScheduleOperation('document_action')

    await act(async () => {
      await result.current.deleteSchedule({schedule: createSchedule('a')})
    })

    expect(mockLog).toHaveBeenCalledTimes(1)
    expect(mockLog).toHaveBeenCalledWith(
      expect.objectContaining({name: 'Scheduled Publishing Schedule Deleted'}),
      {source: 'document_action', count: 1},
    )
  })

  it('logs nothing when deleting a schedule fails', async () => {
    const {result} = await renderScheduleOperation('document_action', [`${SCHEDULES_URL}/a`])

    await act(async () => {
      await result.current.deleteSchedule({schedule: createSchedule('a')})
    })

    expect(mockLog).not.toHaveBeenCalled()
  })

  it('counts only the schedules the API deleted when deleting several at once', async () => {
    const {result} = await renderScheduleOperation('tool', [`${SCHEDULES_URL}/b`])

    await act(async () => {
      await result.current.deleteSchedules({
        schedules: [createSchedule('a'), createSchedule('b'), createSchedule('c')],
      })
    })

    expect(eventLogs('Scheduled Publishing Schedule Deleted')).toEqual([
      [
        expect.objectContaining({name: 'Scheduled Publishing Schedule Deleted'}),
        {source: 'tool', count: 2},
      ],
    ])
  })

  it('logs nothing when every schedule in a bulk delete fails', async () => {
    const {result} = await renderScheduleOperation('tool', [
      `${SCHEDULES_URL}/a`,
      `${SCHEDULES_URL}/b`,
    ])

    await act(async () => {
      await result.current.deleteSchedules({schedules: [createSchedule('a'), createSchedule('b')]})
    })

    expect(mockLog).not.toHaveBeenCalled()
  })

  it('logs a schedule published now after the schedules API publishes it', async () => {
    const {result} = await renderScheduleOperation('tool')

    await act(async () => {
      await result.current.publishSchedule({schedule: createSchedule('a')})
    })

    expect(mockLog).toHaveBeenCalledTimes(1)
    expect(mockLog).toHaveBeenCalledWith(
      expect.objectContaining({name: 'Scheduled Publishing Schedule Published Now'}),
      {source: 'tool'},
    )
  })

  it('logs nothing when publishing a schedule now fails', async () => {
    const {result} = await renderScheduleOperation('tool', [`${SCHEDULES_URL}/a/publish`])

    await act(async () => {
      await result.current.publishSchedule({schedule: createSchedule('a')})
    })

    expect(mockLog).not.toHaveBeenCalled()
  })
})
