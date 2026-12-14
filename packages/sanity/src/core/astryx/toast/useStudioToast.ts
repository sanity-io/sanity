import {useToast} from '@astryxdesign/core/Toast'
import {useMemo} from 'react'

import {DISMISS_DURATION, type StudioToastParams, toToastOptions} from './toastOptions'

export {type StudioToastParams} from './toastOptions'

/** @internal */
export interface StudioToast {
  /**
   * Shows a toast, or updates the visible one with the same `id`. Returns the id of the toast.
   * A `duration` of `0.01` removes the toast with that `id` instead.
   */
  push: (params: StudioToastParams) => string
}

let nextToastId = 0

function createToastId(): string {
  nextToastId += 1
  return String(nextToastId)
}

/** Dismiss functions of the visible toasts, by id. */
const dismissers = new Map<string, () => void>()

/**
 * Shows toasts, with the parameters of `@sanity/ui` v4's `useToast().push`, on Astryx's `useToast`.
 * The returned object is stable across renders, so it can sit in dependency arrays.
 *
 * Needs no provider. Astryx draws the toasts in a viewport that its own `LayerProvider` owns, or
 * in a fallback viewport on `document.body` when there is none.
 *
 * @internal
 */
export function useStudioToast(): StudioToast {
  const showToast = useToast()

  return useMemo<StudioToast>(
    () => ({
      push(params) {
        const id = params.id || createToastId()

        if (params.duration === DISMISS_DURATION) {
          dismissers.get(id)?.()
          return id
        }

        const dismiss = showToast(
          toToastOptions(params, id, () => {
            if (dismissers.get(id) === dismiss) dismissers.delete(id)
          }),
        )
        dismissers.set(id, dismiss)
        return id
      },
    }),
    [showToast],
  )
}
