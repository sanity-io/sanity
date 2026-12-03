import {type RefObject, useEffect, useEffectEvent} from 'react'

/**
 * Calls `onOpen` once every time the popover that holds `ref` opens. Sanity UI 5's `Popover`
 * mounts its content while the first opening starts, before the popover shows, and keeps it
 * mounted while closed, so a mount effect can neither focus into it nor run again on a later
 * opening.
 */
export function useOnPopoverOpen(ref: RefObject<HTMLElement | null>, onOpen: () => void): void {
  const handleOpen = useEffectEvent(onOpen)

  useEffect(() => {
    const popover = ref.current?.closest<HTMLElement>('[popover]')
    if (!popover) return undefined
    // The effect can run once the popover shows but before its `toggle` event arrives
    let handled = false
    const open = () => {
      if (handled) return
      handled = true
      handleOpen()
    }
    const handleToggle = (event: Event) => {
      if ((event as ToggleEvent).newState === 'open') open()
      else handled = false
    }
    popover.addEventListener('toggle', handleToggle)
    if (popover.matches(':popover-open')) open()
    return () => popover.removeEventListener('toggle', handleToggle)
  }, [ref])
}
