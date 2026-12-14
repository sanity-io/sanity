import {type ReactNode} from 'react'

import {type ToastContextValue, type ToastParams} from './types'

/** What the controller hands the renderer's toast store: the part of Base UI's `add()` it uses. */
export interface ToastStoreApi {
  add: (options: {
    id: string
    title: ReactNode
    description: ReactNode
    type: ToastParams['status']
    timeout: number
    data: ToastData
  }) => unknown
  close: (id: string) => void
}

/** What `push()` stores on a toast besides its title, description and status. */
export interface ToastData {
  closable: boolean
  duration: number
  /** Position in the stack: the toast pushed (or re-pushed) last is the bottom one. */
  order: number
}

/** `push()` uses this duration for a toast pushed without one. */
export const DEFAULT_DURATION = 5000
/** `push({id, duration: 0.01})` removes the toast with that `id`. */
const REMOVE_DURATION = 0.01

let toastId = 0

function generateToastId(): string {
  return String(toastId++)
}

/**
 * The seam between `useToast().push()` and the toast store of the renderer. `ToastProvider` is
 * mounted before sign-in and has to stay tiny, so the renderer, which carries Base UI, is loaded
 * on the first `push()`: calls wait in a queue until the renderer connects.
 */
export interface ToastController {
  push: ToastContextValue['push']
  /** Hands the store to the controller and flushes what was pushed before. Returns the disconnect function */
  connect: (api: ToastStoreApi) => () => void
  /** Whether a toast was ever pushed: what tells the provider to load the renderer */
  hasPushed: () => boolean
  subscribe: (listener: () => void) => () => void
}

export function createToastController(): ToastController {
  let api: ToastStoreApi | null = null
  let queue: ((api: ToastStoreApi) => void)[] = []
  let order = 0
  let pushed = false
  const listeners = new Set<() => void>()

  function run(job: (api: ToastStoreApi) => void) {
    if (api) job(api)
    else queue.push(job)
  }

  function markPushed() {
    if (pushed) return
    pushed = true
    for (const listener of listeners) listener()
  }

  return {
    push(params: ToastParams) {
      const id = params.id || generateToastId()
      // A falsy duration (`0`, `undefined`) means the default, as in @sanity/ui
      const duration = params.duration || DEFAULT_DURATION

      if (duration === REMOVE_DURATION) {
        run((current) => current.close(id))
        return id
      }

      const nextOrder = ++order
      // Every field is set, so that pushing an `id` again replaces the previous toast's params
      // instead of merging into them. `timeout: 0` hands the countdown to the toast itself.
      run((current) =>
        current.add({
          id,
          title: params.title,
          description: params.description,
          type: params.status,
          timeout: 0,
          data: {closable: Boolean(params.closable), duration, order: nextOrder},
        }),
      )
      markPushed()
      return id
    },
    connect(next) {
      api = next
      const pending = queue
      queue = []
      for (const job of pending) job(next)
      return () => {
        if (api === next) api = null
      }
    },
    hasPushed: () => pushed,
    subscribe(listener) {
      listeners.add(listener)
      return () => listeners.delete(listener)
    },
  }
}
