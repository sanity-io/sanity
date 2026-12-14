/**
 * jsdom has no Popover API, which the `@sanity/ui` 5 components (the Toaster, and the overlays
 * built on it) and the studio's own `Popover`, `Tooltip` and `MenuButton` call. This tracks which
 * elements are open, so `showPopover()`, `hidePopover()`, `togglePopover()` and `:popover-open`
 * (which jsdom's selector engine rejects) answer, and fires `beforetoggle` and `toggle` with
 * `oldState` and `newState`. `@sanity/ui` 5 mounts the content of its popovers and menus on
 * `beforetoggle`. A popover is not placed in a top layer and does not light dismiss.
 *
 * jsdom's own style sheet hides every `[popover]` that does not match `:popover-open`, and it
 * never does, so an attribute marks the open ones and a style rule displays them.
 *
 * Source code must not test for the Popover API to take another path: there is one code path, and
 * this makes it run in jsdom.
 */
if (typeof HTMLElement !== 'undefined' && !('showPopover' in HTMLElement.prototype)) {
  const OPEN_ATTRIBUTE = 'data-test-popover-open'
  const openPopovers = new WeakSet<Element>()

  const toggleEvent = (type: string, open: boolean) =>
    Object.assign(new Event(type), {
      oldState: open ? 'closed' : 'open',
      newState: open ? 'open' : 'closed',
    })

  const setOpen = (element: HTMLElement, open: boolean) => {
    if (openPopovers.has(element) === open) return
    element.dispatchEvent(toggleEvent('beforetoggle', open))
    if (open) {
      openPopovers.add(element)
      element.setAttribute(OPEN_ATTRIBUTE, '')
    } else {
      openPopovers.delete(element)
      element.removeAttribute(OPEN_ATTRIBUTE)
    }
    element.dispatchEvent(toggleEvent('toggle', open))
  }

  Object.assign(HTMLElement.prototype, {
    showPopover(this: HTMLElement) {
      setOpen(this, true)
    },
    hidePopover(this: HTMLElement) {
      setOpen(this, false)
    },
    togglePopover(this: HTMLElement, force?: boolean) {
      const open = force ?? !openPopovers.has(this)
      setOpen(this, open)
      return open
    },
  })

  // The element an invoker's `popovertarget` names, which the `@sanity/ui` 5 menu's triggers read to
  // open their menu and submenu on a click
  Object.defineProperty(HTMLElement.prototype, 'popoverTargetElement', {
    configurable: true,
    get(this: HTMLElement) {
      const id = this.getAttribute('popovertarget')
      return id ? this.ownerDocument.getElementById(id) : null
    },
  })

  const matches = Element.prototype.matches
  Object.assign(Element.prototype, {
    matches(this: Element, selectors: string) {
      return selectors === ':popover-open' ? openPopovers.has(this) : matches.call(this, selectors)
    },
  })

  const styles = document.createElement('style')
  styles.textContent = `[popover][${OPEN_ATTRIBUTE}] { display: block; }`
  document.head.append(styles)
}
