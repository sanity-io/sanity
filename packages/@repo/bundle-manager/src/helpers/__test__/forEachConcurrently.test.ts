import {describe, expect, it} from 'vitest'

import {forEachConcurrently} from '../forEachConcurrently'

function deferred() {
  let resolve!: () => void
  let reject!: (error: unknown) => void
  const promise = new Promise<void>((res, rej) => {
    resolve = res
    reject = rej
  })
  return {promise, resolve, reject}
}

const tick = () => new Promise((resolve) => setTimeout(resolve, 0))

describe('forEachConcurrently()', () => {
  it('never has more than `concurrency` items in flight and processes every item', async () => {
    const items = Array.from({length: 20}, (_, i) => i)
    const processed: number[] = []
    let inFlight = 0
    let maxInFlight = 0

    await forEachConcurrently(
      items,
      {concurrency: 4, progressInterval: 50, label: 'pkg', log: () => {}},
      async (item) => {
        inFlight++
        maxInFlight = Math.max(maxInFlight, inFlight)
        await tick()
        processed.push(item)
        inFlight--
      },
    )

    expect(maxInFlight).toBe(4)
    expect(processed.toSorted((a, b) => a - b)).toEqual(items)
  })

  it('logs progress every `progressInterval` items and a final summary', async () => {
    const logs: string[] = []
    let time = 0

    await forEachConcurrently(
      Array.from({length: 7}, (_, i) => i),
      {
        concurrency: 1,
        progressInterval: 3,
        label: 'sanity',
        log: (message) => logs.push(message),
        now: () => time,
      },
      async () => {
        time += 500
      },
    )

    expect(logs).toEqual([
      'sanity: 3/7 uploaded (1.5s)',
      'sanity: 6/7 uploaded (3.0s)',
      'sanity: 7/7 uploaded in 3.5s',
    ])
  })

  it('stops starting new items after a failure, waits for in-flight ones and rethrows', async () => {
    const logs: string[] = []
    const started: number[] = []
    const pending = new Map<number, ReturnType<typeof deferred>>()
    const error = new Error('upload failed')

    const run = forEachConcurrently(
      [0, 1, 2, 3, 4],
      {concurrency: 2, progressInterval: 50, label: 'pkg', log: (message) => logs.push(message)},
      (item) => {
        started.push(item)
        const d = deferred()
        pending.set(item, d)
        return d.promise
      },
    )
    const settled = run.catch((err: unknown) => err)

    pending.get(0)!.reject(error)
    await tick()
    expect(started).toEqual([0, 1])

    pending.get(1)!.resolve()
    expect(await settled).toBe(error)
    expect(started).toEqual([0, 1])
    expect(logs).toEqual([expect.stringMatching(/^pkg: failed after 1\/5 uploaded \(/)])
  })

  it('handles an empty list', async () => {
    const logs: string[] = []
    await forEachConcurrently(
      [],
      {
        concurrency: 4,
        progressInterval: 50,
        label: 'pkg',
        log: (message) => logs.push(message),
        now: () => 0,
      },
      async () => {},
    )
    expect(logs).toEqual(['pkg: 0/0 uploaded in 0.0s'])
  })
})
