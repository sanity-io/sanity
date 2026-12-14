import {type MouseEvent, type ReactElement, type ReactNode} from 'react'
import {Menu, type Placement} from 'ui5'

/**
 * A menu of actions opened from a trigger. `@sanity/ui` 5's `Menu` stays open after a row is
 * chosen, so this closes it after a click on a row.
 */
export function ActionMenu(props: {
  /** The button that opens the menu. It must render a `button`. */
  trigger: ReactElement<Record<string, unknown>>
  /** Names the menu for assistive technology. */
  label: string
  placement?: Placement
  /** `Menu.Button` rows. */
  children: ReactNode
}) {
  const {trigger, label, placement = 'bottom-start', children} = props

  const closeAfterChoice = (event: MouseEvent<HTMLDivElement>) => {
    const row = event.target instanceof Element ? event.target.closest('[role^="menuitem"]') : null
    if (row && row.getAttribute('aria-haspopup') !== 'menu') event.currentTarget.hidePopover()
  }

  return (
    <Menu>
      <Menu.Trigger>{trigger}</Menu.Trigger>
      <Menu.Content aria-label={label} onClick={closeAfterChoice} placement={placement}>
        {children}
      </Menu.Content>
    </Menu>
  )
}
