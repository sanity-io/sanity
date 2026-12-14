import {useEffect, useEffectEvent, useId, useSyncExternalStore} from 'react'

const stack: string[] = []
const listeners = new Set<() => void>()

function emit() {
  for (const listener of listeners) listener()
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

/**
 * Whether this overlay is the topmost one that registered through this hook. Astryx overlays live
 * in the browser's top layer and know nothing of each other's Escape handling, so a dialog and the
 * confirm popover opened from it use this to decide which of them an Escape press closes.
 */
export function useIsTopLayer(enabled = true): boolean {
  const id = useId()

  useEffect(() => {
    if (!enabled) return undefined
    stack.push(id)
    emit()
    return () => {
      stack.splice(stack.indexOf(id), 1)
      emit()
    }
  }, [enabled, id])

  return useSyncExternalStore(
    subscribe,
    () => stack.at(-1) === id,
    () => false,
  )
}

/**
 * Calls `handler` for every `keydown` on the document. With `capture` it runs before the
 * listeners that bubble to the document, which includes Astryx's: an overlay that claims Escape
 * calls `preventDefault()` there, and Astryx's layer stack (and the browser's close request for a
 * native modal) then leave the press alone.
 */
export function useGlobalKeyDown(
  handler: (event: KeyboardEvent) => void,
  options?: {capture?: boolean},
) {
  const onKeyDown = useEffectEvent(handler)
  const capture = options?.capture ?? false

  useEffect(() => {
    const listener = (event: KeyboardEvent) => onKeyDown(event)
    document.addEventListener('keydown', listener, capture)
    return () => document.removeEventListener('keydown', listener, capture)
  }, [capture])
}

/**
 * Calls `listener` when a mouse press lands outside every element `getElements` returns. Pass
 * `false` as the listener to turn it off.
 */
export function useClickOutsideEvent(
  listener: false | ((event: MouseEvent) => void),
  getElements: () => (HTMLElement | null | undefined)[],
) {
  const onPress = useEffectEvent((event: MouseEvent) => {
    if (!listener) return
    const target = event.target as Node | null
    const elements = getElements().filter(Boolean) as HTMLElement[]
    if (target && elements.some((element) => element.contains(target))) return
    listener(event)
  })
  const isActive = Boolean(listener)

  useEffect(() => {
    if (!isActive) return undefined
    const handle = (event: MouseEvent) => onPress(event)
    document.addEventListener('mousedown', handle)
    return () => document.removeEventListener('mousedown', handle)
  }, [isActive])
}
