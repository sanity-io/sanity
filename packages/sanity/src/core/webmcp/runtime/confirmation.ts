import {BehaviorSubject, distinctUntilChanged, map} from 'rxjs'

import {type ConfirmationController, type PendingConfirmation} from '../types'

/** MCP clients give up on a call after about 60 seconds. */
const CONFIRMATION_TIMEOUT_MS = 45_000

/**
 * Asks the user to confirm, one request at a time. The time limit includes the wait in the queue.
 *
 * @internal
 */
export const createConfirmationController = (): ConfirmationController => {
  const queue$ = new BehaviorSubject<readonly PendingConfirmation[]>([])
  let lastId = 0

  return {
    request: (request, {signal}) =>
      new Promise((resolve, reject) => {
        signal.throwIfAborted()

        const deadline = Date.now() + CONFIRMATION_TIMEOUT_MS
        let wasSeen = false

        const close = () => {
          clearTimeout(timer)
          signal.removeEventListener('abort', abort)
          queue$.next(queue$.getValue().filter((candidate) => candidate !== pending))
        }
        const abort = () => {
          close()
          reject(signal.reason)
        }
        const expire = () => {
          close()
          resolve(wasSeen ? 'timed_out' : 'unavailable')
        }

        const pending: PendingConfirmation = {
          id: ++lastId,
          request,
          markSeen: () => {
            wasSeen = true
          },
          settle: (decision) => {
            // Browsers delay timers in background tabs and during sleep, so the dialog may outlive the limit
            if (Date.now() >= deadline) {
              expire()
              return
            }
            close()
            resolve(decision)
          },
        }
        const timer = setTimeout(expire, CONFIRMATION_TIMEOUT_MS)
        signal.addEventListener('abort', abort)
        queue$.next([...queue$.getValue(), pending])
      }),
    pending$: queue$.pipe(
      map((queue) => queue[0] ?? null),
      distinctUntilChanged(),
    ),
  }
}
