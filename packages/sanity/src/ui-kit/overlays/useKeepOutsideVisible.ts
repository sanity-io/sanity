import {type RefObject, useLayoutEffect} from 'react'

/**
 * Keeps the rest of the page in the accessibility tree while a Base UI popup is open.
 *
 * Base UI's focus manager sets `aria-hidden="true"` on everything outside a modal popup, and on
 * everything outside a combobox popup whose input is outside the popup, whatever the `modal`
 * prop says. `@sanity/ui` never did: a dialog traps the focus, and content behind it (or behind
 * a results list) stays reachable by role and by assistive technology. The attribute is added in
 * a passive effect after the popup mounts, so the popup cannot opt out; this removes it again,
 * for the siblings along the ancestor chain of the popup (and of its anchor and of the page's live regions), which is the set Base UI marks.
 *
 * Focus trapping, Escape and outside presses are not touched.
 */
export function useKeepOutsideVisible(
  active: boolean,
  popupRef: RefObject<Element | null>,
  /** An element outside the popup that Base UI keeps visible too, as a combobox's input */
  anchorRef?: RefObject<Element | null>,
): void {
  // A layout effect, so the observer is there before Base UI's passive effect marks the page
  useLayoutEffect(() => {
    if (!active) return undefined

    const observer = new MutationObserver((records) => {
      const popup = popupRef.current
      if (!popup) return
      // Base UI also keeps every `aria-live` element of the page out of the hidden set, and so
      // hides the siblings along their ancestors, which can be inside another dialog
      const kept = [
        popup,
        anchorRef?.current,
        ...document.body.querySelectorAll('[aria-live]'),
      ].filter((element) => element != null)
      for (const {target, oldValue} of records) {
        if (!(target instanceof Element) || oldValue === 'true') continue
        if (target.getAttribute('aria-hidden') !== 'true') continue
        const parent = target.parentElement
        if (!parent || popup.contains(target)) continue
        if (kept.some((element) => target.contains(element))) continue
        if (kept.some((element) => parent.contains(element))) target.removeAttribute('aria-hidden')
      }
    })
    observer.observe(document.body, {
      attributeFilter: ['aria-hidden'],
      attributeOldValue: true,
      attributes: true,
      subtree: true,
    })
    return () => observer.disconnect()
  }, [active, anchorRef, popupRef])
}
