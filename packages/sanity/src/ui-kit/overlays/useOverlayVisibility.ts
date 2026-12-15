import {useCallback, useEffect, useState} from 'react'

/**
 * The events on the reference of a popup that count as intent to open it: focus before a key
 * press, the pointer entering before a click or a tap. The ones `@sanity/ui` v4 listens for.
 */
const INTENT_EVENTS = ['focusin', 'pointerenter', 'pointerdown'] as const

/** @internal */
export interface OverlayVisibilityOptions {
  /**
   * The element whose intent (focus, pointer) mounts the content before the overlay opens. Only
   * read when `lazy`.
   */
  intent?: HTMLElement | null
  /**
   * Mount the content on the first `open`, or on the first intent on `intent`, as the `Popover`
   * and `MenuButton` of `@sanity/ui` v4 do, instead of from the first render, as its `Tooltip`
   * does. A studio holds hundreds of closed popovers and menus, and a menu holds the state of its
   * items: none of that is mounted before someone goes for the button.
   */
  lazy?: boolean
}

/**
 * Keeps the content of a closed overlay mounted but hidden, as `@sanity/ui` does: render it under
 * `<Activity mode={mode}>`, and only once `rendered`, and pass `onOpenChangeComplete` to the Base
 * UI root. The content stays visible while the overlay plays its exit transition, so that the
 * transition is not cut short, and is hidden once Base UI reports it has finished. A hidden
 * `Activity` runs the cleanup of every effect below it, so a closed overlay holds no listeners.
 *
 * @internal
 */
export function useOverlayVisibility(
  open: boolean,
  options: OverlayVisibilityOptions = {},
): {
  mode: 'visible' | 'hidden'
  /** Whether the content has been mounted: always, unless `lazy`, from the first intent or open */
  rendered: boolean
  onOpenChangeComplete: (open: boolean) => void
} {
  const {intent = null, lazy = false} = options
  const [shown, setShown] = useState(open)
  const [rendered, setRendered] = useState(open || !lazy)
  if (open && !shown) setShown(true)
  if (open && !rendered) setRendered(true)

  useEffect(() => {
    if (rendered || !intent) return undefined
    const controller = new AbortController()
    const handleIntent = () => setRendered(true)
    for (const type of INTENT_EVENTS) {
      intent.addEventListener(type, handleIntent, {signal: controller.signal})
    }
    // The reference may have the focus already, which `focusin` reported before this listened
    if (intent.contains(intent.ownerDocument.activeElement)) queueMicrotask(handleIntent)
    return () => controller.abort()
  }, [intent, rendered])

  const onOpenChangeComplete = useCallback((nextOpen: boolean) => {
    if (!nextOpen) setShown(false)
  }, [])

  return {mode: open || shown ? 'visible' : 'hidden', rendered, onOpenChangeComplete}
}
