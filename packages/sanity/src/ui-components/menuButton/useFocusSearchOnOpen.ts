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
 * The kit `Menu` mounts its content on open, so the field mounts with each open and the ref runs
 * then. The menu moves the focus into itself as it opens, so the field waits two animation frames
 * to take it after that.
 *
 * Arrow keys typed in the field move into the list from its ends: ArrowDown to the first visible
 * row, ArrowUp to the last. Rows in a hidden section (a footer hidden while filtering) are skipped.
 * The menu keeps its active row as an index that only its own keys move, so the field steers it
 * with keys: Home, then ArrowDown once per row before the target. The menu updates its index
 * synchronously, so the sequence lands on the target, and the menu then focuses it.
 *
 * A menu that stays mounted, hidden, after its first open does not run the ref callback again when
 * it reopens. An `IntersectionObserver` covers that: each time the hidden field becomes visible
 * again, it takes the focus the same way. A field that is mounted while the menu is still closed
 * cannot take the focus, because it is not rendered.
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

    let forwarding = false
    // The keys go to the menu, not the field: a text field keeps keys such as Home for its caret,
    // so the menu would never see the one that resets its active row
    const forward = (key: string) => {
      const target = element.closest('[data-ui="Menu"]') ?? element
      target.dispatchEvent(new KeyboardEvent('keydown', {key, bubbles: true, cancelable: true}))
    }
    const handleKeyDown = (event: KeyboardEvent) => {
      if (forwarding || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return
      if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return
      event.preventDefault()
      event.stopPropagation()
      // The rows the menu moves between, in its order (DOM order, enabled), and which of them show
      const menu = element.closest('[data-ui="Menu"]')
      const rows = [
        ...(menu?.querySelectorAll<HTMLElement>(
          '[data-ui="MenuItem"]:not([disabled]):not([data-disabled="true"])',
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
      if (!target) return
      forwarding = true
      forward('Home')
      for (let step = rows.indexOf(target); step > 0; step--) forward('ArrowDown')
      forwarding = false
      // When the target already was the menu's active row, its index does not change and the menu
      // does not move the focus: the field hands it over itself, once the menu has had its frame.
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          if (element.ownerDocument.activeElement === element) target.focus()
        })
      })
    }
    element.addEventListener('keydown', handleKeyDown)

    // Only a change from hidden to visible is an open. The observer also reports the starting state
    // and repeated visible states, and a focus scheduled by those could land after the menu closed.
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
