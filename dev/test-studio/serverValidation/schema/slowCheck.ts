/**
 * How long the slug check takes on the server, so that the stamp visibly stays `pending` before it
 * settles.
 */
export const SLOW_CHECK_MS = 3000

export function wait(ms: number, signal?: AbortSignal) {
  return new Promise<void>((resolve, reject) => {
    const timer = setTimeout(resolve, ms)
    signal?.addEventListener('abort', () => {
      clearTimeout(timer)
      reject(signal.reason)
    })
  })
}
