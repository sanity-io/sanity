/**
 * A ref for a popup that scrolls its own list, which keeps a scroll that reaches its end from
 * moving the page behind it. The kit's autocomplete popup takes no class name, so this sets the
 * rule on the element itself.
 */
export function popupScrollRef(popup: HTMLElement | null) {
  if (popup) popup.style.overscrollBehavior = 'none contain'
}
