import {useSyncExternalStore} from 'react'

/** How long after a tooltip closes the next tooltip opens without its delay. */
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
 * Tooltips are one delay group in the studio: while one is open, and for a moment after it
 * closes, the next one opens at once. Astryx has no delay group, so this is the whole of it.
 */
export function useTooltipGroupWarm(): boolean {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot)
}

/** Call with `true` when a tooltip opens and `false` when it closes. */
export function noteTooltipOpenChange(isOpen: boolean) {
  clearTimeout(warmTimer)
  if (isOpen) {
    setWarm(true)
  } else {
    warmTimer = setTimeout(() => setWarm(false), WARM_DURATION_MS)
  }
}
