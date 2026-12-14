import {useCallback} from 'react'

/**
 * A touch device opens its on-screen keyboard when a text field takes focus, which would cover the
 * menu's list (the navigation drawer shows these menus on phones). Only a fine pointer with hover,
 * a mouse or trackpad with a physical keyboard, focuses the field.
 */
function canFocusSearchField(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return true
  return window.matchMedia('(hover: hover) and (pointer: fine)').matches
}

/**
 * Ref callback for the search field of a navbar perspective menu: focuses the field when the menu
 * opens, so the user can type straight away.
 *
 * The field waits two frames to take the focus, after the popover has shown.
 *
 * Arrow keys typed in the field move into the list from its ends: ArrowDown to the first visible
 * row, ArrowUp to the last. Rows in a hidden section (a footer hidden while filtering) are skipped.
 *
 * A menu stays mounted, hidden, after its first open, so the ref callback does not run again when
 * the menu reopens. The popover's `toggle` event covers that: each time the menu opens again, the
 * field takes the focus the same way (a field outside a popover uses an `IntersectionObserver`).
 * A field that is mounted while the menu is still closed cannot take the focus, because it is not
 * rendered.
 */
export function useFocusSearchOnOpen(): (element: HTMLInputElement | null) => (() => void) | void {
  return useCallback((element: HTMLInputElement | null) => {
    if (!element || !canFocusSearchField()) return undefined

    let firstFrame: number | undefined
    let secondFrame: number | undefined
    const cancelPending = () => {
      if (firstFrame !== undefined) cancelAnimationFrame(firstFrame)
      if (secondFrame !== undefined) cancelAnimationFrame(secondFrame)
    }
    const focusAfterMenuSettles = () => {
      cancelPending()
      firstFrame = requestAnimationFrame(() => {
        secondFrame = requestAnimationFrame(() => element.focus({preventScroll: true}))
      })
    }

    focusAfterMenuSettles()

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return
      if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return
      event.preventDefault()
      event.stopPropagation()
      // The rows the menu moves between, in its order (DOM order, enabled), and which of them show
      const menu = element.closest('[data-ui="Menu"]')
      const rows = [
        ...(menu?.querySelectorAll<HTMLElement>(
          '[role^="menuitem"]:not([disabled]):not([aria-disabled="true"]):not([data-menu-navigation="skip"])',
        ) ?? []),
      ]
      // A section the menu hides (a footer hidden while filtering), not a wrapper of the menu
      const unhidden = rows.filter((row) => {
        const hiddenAncestor = row.closest('[hidden]')
        return !hiddenAncestor || !menu?.contains(hiddenAncestor)
      })
      const laidOut = unhidden.filter((row) => row.getClientRects().length > 0)
      // Without layout (no row has a box, as in a test DOM), only the `hidden` attribute can say
      // which rows show
      const visible = laidOut.length > 0 ? laidOut : unhidden
      const target = event.key === 'ArrowDown' ? visible[0] : visible[visible.length - 1]
      target?.focus()
    }
    element.addEventListener('keydown', handleKeyDown)

    // The popover that holds the menu says when it opens and closes: that is an open. A field that
    // is not in a popover has only its visibility to go by, where only a change from hidden to
    // visible is an open (the observer also reports the starting state and repeated visible
    // states, and a focus scheduled by those could land after the menu closed).
    const popover = element.closest<HTMLElement>('[popover]')
    if (popover) {
      const handleToggle = (event: Event) => {
        if ((event as Event & {newState?: string}).newState === 'open') focusAfterMenuSettles()
        else cancelPending()
      }
      popover.addEventListener('toggle', handleToggle)
      return () => {
        popover.removeEventListener('toggle', handleToggle)
        element.removeEventListener('keydown', handleKeyDown)
        cancelPending()
      }
    }

    let wasVisible = false
    const observer = new IntersectionObserver((entries) => {
      const visible = entries.some((entry) => entry.isIntersecting)
      if (visible && !wasVisible) focusAfterMenuSettles()
      if (!visible) cancelPending()
      wasVisible = visible
    })
    observer.observe(element)

    return () => {
      element.removeEventListener('keydown', handleKeyDown)
      observer.disconnect()
      cancelPending()
    }
  }, [])
}
