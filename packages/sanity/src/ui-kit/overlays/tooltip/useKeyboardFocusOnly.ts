import {type FocusEvent, useCallback, useEffect} from 'react'

/** The keys that move the focus: a focus event right after one of them was moved by the user */
const NAVIGATION_KEYS = new Set([
  'ArrowDown',
  'ArrowLeft',
  'ArrowRight',
  'ArrowUp',
  'End',
  'Home',
  'PageDown',
  'PageUp',
  'Tab',
])

/** How long after a navigation key a focus event still counts as the key's doing, in ms */
const FOCUS_WINDOW = 300

let subscribers = 0
let lastNavigationKeyAt = Number.NEGATIVE_INFINITY
let lastPointerAt = Number.NEGATIVE_INFINITY
let unsubscribe: (() => void) | undefined

function handleKeyDown(event: KeyboardEvent) {
  if (NAVIGATION_KEYS.has(event.key)) lastNavigationKeyAt = performance.now()
}

function handlePointerDown() {
  lastPointerAt = performance.now()
}

function subscribe() {
  subscribers++
  if (subscribers === 1) {
    document.addEventListener('keydown', handleKeyDown, true)
    document.addEventListener('pointerdown', handlePointerDown, true)
    document.addEventListener('mousedown', handlePointerDown, true)
    unsubscribe = () => {
      document.removeEventListener('keydown', handleKeyDown, true)
      document.removeEventListener('pointerdown', handlePointerDown, true)
      document.removeEventListener('mousedown', handlePointerDown, true)
    }
  }
  return () => {
    subscribers--
    if (subscribers === 0) {
      unsubscribe?.()
      unsubscribe = undefined
    }
  }
}

/**
 * Keeps a trigger from opening on focus that the user did not move there: `@sanity/ui` opens its
 * tooltip on hover and when the user tabs or arrows to the reference. Focus set by a script (a
 * dialog focusing its first button, `element.focus()`) also matches `:focus-visible` while no
 * pointer has been used, so Base UI alone would open the tooltip.
 *
 * Returns an `onFocus` handler for the trigger. It stops Base UI's own focus handling, which is
 * what opens the tooltip, unless a navigation key was the last thing the user pressed.
 */
export function useKeyboardFocusOnly() {
  useEffect(subscribe, [])

  return useCallback((event: FocusEvent & {preventBaseUIHandler?: () => void}) => {
    const now = performance.now()
    const movedByKeyboard =
      now - lastNavigationKeyAt <= FOCUS_WINDOW && lastNavigationKeyAt >= lastPointerAt
    if (!movedByKeyboard) event.preventBaseUIHandler?.()
  }, [])
}
