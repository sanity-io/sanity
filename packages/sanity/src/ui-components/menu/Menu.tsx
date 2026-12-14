import {Flex, type Space} from '@sanity/ui'
import {type ComponentProps, type RefAttributes, use, useEffect, useMemo, useRef} from 'react'
import {MenuContentContext} from 'sanity/_singletons'

import {composeRefs} from '../hooks/composeRefs'
import {eligibleMenuRows, handleMenuNavigationKeys} from './menuNavigation'

/** @internal */
export type MenuProps = Omit<ComponentProps<'div'>, 'role' | 'ref'> & {
  /** The inset of the list. Defaults to the 4px `@sanity/ui` menus keep on every side. */
  padding?: Space
  /** The space between rows. */
  gap?: Space
  /** Moves focus to the first or the last row when a standalone menu mounts. */
  shouldFocus?: 'first' | 'last' | null
} & RefAttributes<HTMLDivElement>

/**
 * Customized Sanity UI <Menu>. Studio menus import it instead of the `@sanity/ui` one, so a change
 * to every studio menu has a single place to go.
 *
 * Below a `MenuButton` (or the content of a `MenuGroup`) it only lays its rows out, in the
 * `role="menu"` list the menu draws itself. Anywhere else, such as in a `Popover`, it is the
 * `role="menu"` list, and moves focus between its rows with the arrow keys.
 *
 * @internal
 */
export function Menu(props: MenuProps) {
  const {padding = 1, gap = 1, onKeyDown, ref, shouldFocus = null, ...rest} = props
  const insideMenuContent = use(MenuContentContext)
  const listRef = useRef<HTMLDivElement | null>(null)

  const mergedRef = useMemo(() => composeRefs(listRef, ref), [ref])

  useEffect(() => {
    if (insideMenuContent || !shouldFocus || !listRef.current) return
    const items = eligibleMenuRows(listRef.current)
    const item = shouldFocus === 'first' ? items[0] : items[items.length - 1]
    item?.focus()
  }, [insideMenuContent, shouldFocus])

  if (insideMenuContent) {
    return (
      <Flex
        data-ui="Menu"
        {...rest}
        flexDirection="column"
        gap={gap}
        onKeyDown={onKeyDown}
        padding={padding}
        ref={ref}
      />
    )
  }

  return (
    <Flex
      aria-orientation="vertical"
      data-ui="Menu"
      {...rest}
      flexDirection="column"
      gap={gap}
      onKeyDown={(event) => {
        onKeyDown?.(event)
        if (!event.defaultPrevented) handleMenuNavigationKeys(event)
      }}
      padding={padding}
      ref={mergedRef}
      role="menu"
      tabIndex={-1}
    />
  )
}
