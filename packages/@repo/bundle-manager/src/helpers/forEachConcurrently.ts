export interface ForEachConcurrentlyOptions {
  concurrency: number
  /** Log progress every time this many items have completed */
  progressInterval: number
  /** Prefix for progress lines, eg the package name */
  label: string
  log?: (message: string) => void
  now?: () => number
}

/**
 * Runs `worker` for every item with at most `concurrency` calls in flight, logging progress every
 * `progressInterval` completed items and a summary at the end. After the first failure no new items
 * are started; the in-flight ones are awaited and then the first error is thrown.
 */
export async function forEachConcurrently<T>(
  items: readonly T[],
  options: ForEachConcurrentlyOptions,
  worker: (item: T) => Promise<void>,
): Promise<void> {
  const {concurrency, progressInterval, label, log = console.log, now = Date.now} = options
  const total = items.length
  const startedAt = now()
  const elapsed = () => `${((now() - startedAt) / 1000).toFixed(1)}s`

  let nextIndex = 0
  let completed = 0
  let failure: {error: unknown} | undefined

  async function runWorker() {
    while (!failure && nextIndex < total) {
      const item = items[nextIndex++]
      try {
        await worker(item)
      } catch (error) {
        failure ??= {error}
        return
      }
      completed++
      if (completed % progressInterval === 0 && completed < total) {
        log(`${label}: ${completed}/${total} uploaded (${elapsed()})`)
      }
    }
  }

  await Promise.all(Array.from({length: Math.min(concurrency, total)}, runWorker))

  if (failure) {
    log(`${label}: failed after ${completed}/${total} uploaded (${elapsed()})`)
    throw failure.error
  }
  log(`${label}: ${completed}/${total} uploaded in ${elapsed()}`)
}
