import {type ToastDismissFn, type ToastOptions} from '@astryxdesign/core/Toast'

/** Shows a toast, like the function Astryx's `useToast` returns. */
type ShowToast = (options: ToastOptions) => ToastDismissFn

let showToast: ShowToast | null = null
let pending: ((show: ShowToast) => void)[] = []

/**
 * Hands the Astryx `showToast` of the mounted `StudioToastHost` to the toasts that were pushed
 * before it loaded, which run in the order they were pushed. `null` when the host unmounts.
 */
export function registerToastHost(show: ShowToast | null): void {
  showToast = show
  if (!show) return
  const queued = pending
  pending = []
  for (const task of queued) task(show)
}

/**
 * Runs `task` with the toast function now, or as soon as the host has loaded. The host is a lazy
 * module, so the Astryx toast implementation stays out of the code every studio loads before it
 * can show its login screen.
 */
export function withToastHost(task: (show: ShowToast) => void): void {
  if (showToast) task(showToast)
  else pending.push(task)
}
