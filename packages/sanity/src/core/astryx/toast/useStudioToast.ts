import {withToastHost} from './toastBridge'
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

const STUDIO_TOAST: StudioToast = {
  push(params) {
    const id = params.id || createToastId()

    if (params.duration === DISMISS_DURATION) {
      withToastHost(id, () => dismissers.get(id)?.())
      return id
    }

    withToastHost(id, (showToast) => {
      const dismiss = showToast(
        toToastOptions(params, id, () => {
          if (dismissers.get(id) === dismiss) dismissers.delete(id)
        }),
      )
      dismissers.set(id, dismiss)
    })
    return id
  },
}

/**
 * Shows toasts, with the parameters of `@sanity/ui` v4's `useToast().push`, on Astryx's `useToast`.
 * The returned object is the same on every render, so it can sit in dependency arrays.
 *
 * Toasts are drawn by the `StudioToastHost` that `StudioAstryxRoot` mounts, which loads lazily: a
 * toast pushed before it has loaded shows as soon as it has. It needs no other provider. Astryx
 * draws the toasts in a viewport that its own `LayerProvider` owns.
 *
 * @internal
 */
export function useStudioToast(): StudioToast {
  return STUDIO_TOAST
}
