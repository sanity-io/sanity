import {type FocusEvent, useCallback} from 'react'

/** How long the focus a dialog moves on open keeps tooltips from opening, in ms */
const DIALOG_FOCUS_WINDOW = 500

let suppressedUntil = Number.NEGATIVE_INFINITY

/**
 * Called by an overlay right before it moves the focus into itself: the focus the user did not
 * ask for (a dialog focusing its first button, often the close button) opens no tooltip. Base UI
 * opens a focus tooltip for any `:focus-visible` focus, and a script's focus matches while no
 * pointer was used, where `@sanity/ui` shows a tooltip on hover and when the user tabs to it.
 */
export function suppressTooltipsOnFocusFor(ms = DIALOG_FOCUS_WINDOW) {
  suppressedUntil = performance.now() + ms
}

/**
 * The `onFocus` of a tooltip trigger. It stops Base UI's own focus handling, which is what opens
 * the tooltip, while an overlay moves the focus.
 */
export function useSuppressedFocus() {
  return useCallback((event: FocusEvent & {preventBaseUIHandler?: () => void}) => {
    if (performance.now() < suppressedUntil) event.preventBaseUIHandler?.()
  }, [])
}
