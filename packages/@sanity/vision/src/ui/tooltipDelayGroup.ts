import {useSyncExternalStore} from 'react'

/** How long after a tooltip closes the next tooltip opens without its delay */
const WARM_DURATION_MS = 500

const listeners = new Set<() => void>()
let warm = false
let warmTimer: ReturnType<typeof setTimeout> | undefined

function setWarm(next: boolean) {
  if (warm === next) return
  warm = next
  for (const listener of listeners) listener()
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

const getSnapshot = () => warm
const getServerSnapshot = () => false

/**
 * Vision's tooltips are one delay group: the first one waits a moment, so passing the pointer
 * over a control does not flash one, and while one is open, and for a moment after it closes, its
 * neighbours open at once.
 */
export function useTooltipGroupWarm(): boolean {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot)
}

/** Call with `true` when a tooltip opens and `false` when it closes */
export function noteTooltipOpenChange(isOpen: boolean) {
  clearTimeout(warmTimer)
  if (isOpen) {
    setWarm(true)
  } else {
    warmTimer = setTimeout(() => setWarm(false), WARM_DURATION_MS)
  }
}
