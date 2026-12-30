import {afterEach, beforeEach, describe, expect, test, vi} from 'vitest'

import {
  type ConfirmationController,
  type ConfirmationRequest,
  type PendingConfirmation,
} from '../../types'
import {createConfirmationController} from '../confirmation'

const createRequest = (title: string): ConfirmationRequest => ({
  title,
  surface: 'agent',
  input: [],
})
const signal = new AbortController().signal

const setup = () => {
  const controller = createConfirmationController()
  const shown: (PendingConfirmation | null)[] = []
  controller.pending$.subscribe((pending) => shown.push(pending))
  return {
    controller,
    getTitle: () => shown.at(-1)?.request.title,
    getPending: () => {
      const pending = shown.at(-1)
      if (!pending) throw new Error('Nothing to confirm')
      return pending
    },
  }
}

const ask = (controller: ConfirmationController, title = 'First', options = {signal}) =>
  controller.request(createRequest(title), options)

beforeEach(() => {
  vi.useFakeTimers()
})

afterEach(() => {
  vi.useRealTimers()
})

describe('createConfirmationController', () => {
  test.each(['approved', 'declined'] as const)('returns that the user %s', async (decision) => {
    const {controller, getPending, getTitle} = setup()
    const answer = ask(controller)
    getPending().settle(decision)

    expect(await answer).toBe(decision)
    expect(getTitle()).toBeUndefined()
  })

  test('shows one request at a time, in order', async () => {
    const {controller, getPending, getTitle} = setup()
    const first = ask(controller, 'First')
    const second = ask(controller, 'Second')
    expect(getTitle()).toBe('First')

    getPending().settle('declined')
    expect(getTitle()).toBe('Second')
    getPending().settle('approved')

    expect(await Promise.all([first, second])).toEqual(['declined', 'approved'])
  })

  test('times out after 45 seconds and closes', async () => {
    const {controller, getPending, getTitle} = setup()
    const answer = ask(controller)
    getPending().markSeen()

    vi.advanceTimersByTime(44_999)
    expect(getTitle()).toBe('First')
    vi.advanceTimersByTime(1)

    expect(await answer).toBe('timed_out')
    expect(getTitle()).toBeUndefined()
  })

  test('reports that nobody was available when the request was never on screen', async () => {
    const {controller, getPending} = setup()
    const first = ask(controller, 'First')
    const queued = ask(controller, 'Queued')
    getPending().markSeen()
    vi.advanceTimersByTime(45_000)

    expect(await Promise.all([first, queued])).toEqual(['timed_out', 'unavailable'])
  })

  test('does not accept an approval after the limit, also when the timer is late', async () => {
    const {controller, getPending, getTitle} = setup()
    const answer = ask(controller)
    getPending().markSeen()
    vi.setSystemTime(Date.now() + 45_000)
    getPending().settle('approved')

    expect(await answer).toBe('timed_out')
    expect(getTitle()).toBeUndefined()
  })

  test('closes and rejects when the call is cancelled, also from the queue', async () => {
    const {controller, getPending, getTitle} = setup()
    const first = new AbortController()
    const queued = new AbortController()
    const answers = Promise.allSettled([
      ask(controller, 'First', first),
      ask(controller, 'Queued', queued),
      ask(controller, 'Last'),
    ])

    queued.abort()
    expect(getTitle()).toBe('First')
    first.abort()
    expect(getTitle()).toBe('Last')
    getPending().settle('approved')

    expect(await answers).toEqual([
      {status: 'rejected', reason: first.signal.reason},
      {status: 'rejected', reason: queued.signal.reason},
      {status: 'fulfilled', value: 'approved'},
    ])
  })

  test('shows nothing for a call that was cancelled before', async () => {
    const {controller, getTitle} = setup()

    await expect(ask(controller, 'First', {signal: AbortSignal.abort()})).rejects.toThrow()
    expect(getTitle()).toBeUndefined()
  })
})
