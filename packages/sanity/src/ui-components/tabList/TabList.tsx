import {Flex, type Responsive, type SpaceInherit} from '@sanity/ui'
import {type ComponentProps, type KeyboardEvent} from 'react'

/** @internal */
export type TabListProps = Omit<ComponentProps<'div'>, 'role'> & {
  /** The gap between the tabs. `space` is the v4 name for it. */
  gap?: Responsive<SpaceInherit>
  space?: Responsive<SpaceInherit>
}

const TAB_SELECTOR = '[role="tab"]'

/** Moves focus between the tabs with the arrow keys, wrapping at both ends. */
function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
  if (event.altKey || event.ctrlKey || event.metaKey) return
  const direction = event.key === 'ArrowLeft' ? -1 : event.key === 'ArrowRight' ? 1 : 0
  if (direction === 0) return

  const tabs = Array.from(event.currentTarget.querySelectorAll<HTMLElement>(TAB_SELECTOR))
  if (tabs.length === 0) return
  event.preventDefault()
  const index = tabs.findIndex((tab) => tab === document.activeElement)
  const next = index === -1 ? (direction === 1 ? 0 : tabs.length - 1) : index + direction
  tabs[(next + tabs.length) % tabs.length].focus()
}

/**
 * The row the `Tab`s sit in: a `tablist` that wraps and moves focus between its tabs with the
 * left and right arrow keys.
 *
 * @internal
 */
export function TabList({gap, space, onKeyDown, ...props}: TabListProps) {
  return (
    <Flex
      alignItems="center"
      data-ui="TabList"
      flexWrap="wrap"
      gap={gap ?? space ?? 1}
      {...props}
      onKeyDown={(event) => {
        onKeyDown?.(event)
        if (!event.defaultPrevented) handleKeyDown(event)
      }}
      role="tablist"
    />
  )
}
