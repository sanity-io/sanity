/**
 * Whether an event happened in a dialog or a popover. Those render inside the tool, and the keys
 * and pastes in them belong to them, so the tool-wide shortcuts leave them alone.
 */
export function isInOverlay(target: EventTarget | null): boolean {
  const element =
    target instanceof Element ? target : target instanceof Node ? target.parentElement : null
  return element?.closest('dialog, [popover]') != null
}
