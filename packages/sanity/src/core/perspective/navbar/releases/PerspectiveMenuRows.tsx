import {CalendarIcon} from '@sanity/icons/Calendar'
import {ChevronLeftIcon} from '@sanity/icons/ChevronLeft'
import {ChevronRightIcon} from '@sanity/icons/ChevronRight'
import {Card} from '@sanity/ui'
import {type ComponentProps, type JSX, type ReactNode} from 'react'
import {Box, Flex, Icon, type IconProps, Text} from 'ui5'

import {Button} from '../../../../ui-components/button/Button'

/**
 * The footer menu items' icon style, so the menu's own rows put their marks in the same column.
 *
 * @internal
 */
/**
 * One fixed width for every mark in the menu's own rows, so a variant rhombus, a calendar or an
 * empty slot all start the title at the same place.
 *
 * @internal
 */
export function MenuMarkSlot(props: {children: ReactNode}): JSX.Element {
  return (
    <Flex flexShrink={0} justifyContent="center" style={{width: 14}}>
      {props.children}
    </Flex>
  )
}

/**
 * An empty icon the size of the menu's icons. Links in the menu's groups take it in place of an
 * icon, so their titles stay in the title column while the heading alone carries the dimension's
 * icon.
 *
 * @internal
 */
export function BlankMenuIcon(props: ComponentProps<typeof CalendarIcon>): JSX.Element {
  // A real icon, hidden, so the slot is exactly as wide and tall as the other items' icons
  return <CalendarIcon {...props} aria-hidden style={{...props.style, visibility: 'hidden'}} />
}

/**
 * “No release”: an empty ring the size of the variant rhombus, in the muted colour, for the
 * absence of a release (Default, a real version, has the grey rhombus).
 *
 * @internal
 */
export function NoReleaseMark(): JSX.Element {
  return (
    <span
      aria-hidden
      style={{
        display: 'inline-block',
        width: 9,
        height: 9,
        borderRadius: '50%',
        border: '1.3px solid var(--card-muted-fg-color)',
        boxSizing: 'border-box',
      }}
    />
  )
}

export const MENU_ICON_STYLE = {
  marginInline: '-0.375rem',
  marginBlock: '-0.5rem',
  color: 'var(--card-icon-color)',
}

/**
 * Rows of the navbar perspective menu that change what the menu shows instead of picking
 * something. They are buttons, not menu items: a menu item closes the menu when clicked.
 */

/**
 * One dimension of the view, summarised in a row: its mark, its label, the current value, and a
 * chevron that opens the dimension's full list in place. Laid out exactly like the footer's menu
 * items (`ui-components/menuItem/MenuItem`), so marks and labels share their column.
 *
 * @internal
 */
export function PerspectiveMenuSummaryRow(props: {
  /** The dimension's mark, leading the row; the full list's back row repeats it. */
  mark: IconProps['icon']
  /** Shown before the value. Omitted inside a group, whose heading names the dimension. */
  label?: string
  /** Keeps the mark's column empty, so the value stays in the title column. */
  markHidden?: boolean
  onOpen: () => void
  testId: string
  value: string
}): JSX.Element {
  const {label, mark, markHidden, onOpen, testId, value} = props
  return (
    <Card
      as="button"
      data-testid={testId}
      onClick={onOpen}
      paddingLeft={3}
      paddingRight={3}
      paddingY={3}
      radius={2}
      style={{width: '100%', textAlign: 'left'}}
      type="button"
    >
      <Flex alignItems="center" gap={2}>
        <MenuMarkSlot>
          <Icon
            aria-hidden={markHidden}
            icon={mark}
            size={1}
            style={markHidden ? {...MENU_ICON_STYLE, visibility: 'hidden'} : MENU_ICON_STYLE}
          />
        </MenuMarkSlot>
        {label && (
          <Box flexShrink={0} style={{width: 64}}>
            <Text as="div" size={1} trim style={{color: 'var(--card-muted-fg-color)'}}>
              {label}
            </Text>
          </Box>
        )}
        <Box flexBasis="0%" flexGrow={1} minWidth="0">
          <Text
            as="div"
            size={1}
            style={{color: 'var(--card-fg-color)'}}
            trim
            truncate={1}
            weight="medium"
          >
            {value}
          </Text>
        </Box>
        <Icon icon={ChevronRightIcon} size={1} style={MENU_ICON_STYLE} />
      </Flex>
    </Card>
  )
}

/**
 * A dimension's heading in the menu's first view: its icon and name, over the group of its current
 * value, its links and its create action. The icon is the dimension's (the calendar for releases,
 * two rhombi for variants), not one value's.
 *
 * @internal
 */
export function PerspectiveMenuGroupHeading(props: {
  icon: IconProps['icon']
  /** The icon's colour, when the dimension has its own (the variant colour); else the menu's. */
  iconColor?: string
  label: string
  testId: string
}): JSX.Element {
  const {icon, iconColor, label, testId} = props
  return (
    <Flex
      alignItems="center"
      data-testid={testId}
      gap={2}
      paddingLeft={3}
      paddingRight={3}
      paddingTop={3}
      paddingBottom={2}
    >
      <Box paddingRight={1}>
        <Icon icon={icon} size={1} style={MENU_ICON_STYLE} />
      </Box>
      <Text
        as="div"
        muted
        size={1}
        trim
        weight="medium"
        style={{color: 'var(--card-muted-fg-color)'}}
      >
        {label}
      </Text>
    </Flex>
  )
}

/**
 * The title bar of a dimension's full list, above its search: a back button, the dimension's icon
 * and name, and how many there are. It reads as the view's header, not as a row of the list.
 *
 * @internal
 */
export function PerspectiveMenuViewHeader(props: {
  backLabel: string
  count?: number
  icon: IconProps['icon']
  /** The icon's colour, when the dimension has its own (the variant colour); else the menu's. */
  iconColor?: string
  label: string
  onBack: () => void
  testId: string
}): JSX.Element {
  const {backLabel, count, icon, iconColor, label, onBack, testId} = props
  return (
    <Flex alignItems="center" data-testid={testId} gap={2}>
      <Button
        aria-label={backLabel}
        data-testid={`${testId}-back`}
        icon={ChevronLeftIcon}
        mode="ghost"
        onClick={onBack}
        tooltipProps={{content: backLabel}}
      />
      <Box paddingLeft={1}>
        <Icon
          icon={icon}
          size={1}
          style={iconColor ? {...MENU_ICON_STYLE, color: iconColor} : MENU_ICON_STYLE}
        />
      </Box>
      <Box flexBasis="0%" flexGrow={1} minWidth="0">
        <Text
          as="div"
          size={1}
          trim
          truncate={1}
          weight="semibold"
          style={{color: 'var(--card-fg-color)'}}
        >
          {label}
        </Text>
      </Box>
      {count !== undefined && (
        <Text as="div" muted size={1} trim style={{color: 'var(--card-muted-fg-color)'}}>
          {count}
        </Text>
      )}
    </Flex>
  )
}
