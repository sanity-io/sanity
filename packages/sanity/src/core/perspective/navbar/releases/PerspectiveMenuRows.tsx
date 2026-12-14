import {CalendarIcon} from '@sanity/icons/Calendar'
import {ChevronLeftIcon} from '@sanity/icons/ChevronLeft'
import {ChevronRightIcon} from '@sanity/icons/ChevronRight'
import {Card} from '@sanity/ui'
import {isValidElement, type JSX, type ReactNode} from 'react'
import {Box, Flex, Icon, type IconProps, Text} from 'ui5'

import {Button} from '../../../../ui-components/button/Button'
import {RingIcon} from '../../../components/temporary-icons/Ring'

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
    // As `ui-components/menuItem/MenuItem` lays out its icon: a 13px box (25px glyph box with
    // -0.375rem on each side), then 4px, then the row's 8px gap before the title
    <Box flexShrink={0} paddingRight={1}>
      <Flex alignItems="center" justifyContent="center" style={{width: 13, height: 13}}>
        {props.children}
      </Flex>
    </Box>
  )
}

/**
 * “No release”: Drafts' ring (the `ReleaseAvatarIcon` small drafts glyph), as an icon component so
 * it sits in the menu's icon column like every other mark. The row draws it muted.
 *
 * @internal
 */
export const NoReleaseMark = RingIcon

/**
 * Draws a mark in the menu's icon column. An icon component goes through `Icon`, with the menu
 * items' icon style. A ready element (a variant rhombus, a release avatar, the No release ring)
 * is drawn as it is: wrapping it in `Icon` again would add the negative margins twice and push it
 * off the column's centre.
 *
 * @internal
 */
export function MenuMark(props: {mark: IconProps['icon']; hidden?: boolean; color?: string}) {
  const {color, hidden, mark} = props
  const visibility = hidden ? 'hidden' : undefined
  if (isValidElement(mark)) {
    return (
      // A flex box, not an inline one: an inline wrapper sits on a text line box, whose baseline
      // lifts the glyph off the row's centre. A release icon trims 0.375rem off its 25px box, the
      // menu's icons 0.5rem: the 0.125rem more keeps the row as tall as the others
      <span aria-hidden style={{display: 'flex', marginBlock: '-0.125rem', visibility, color}}>
        {mark}
      </span>
    )
  }
  return (
    <Icon
      aria-hidden={hidden}
      icon={mark}
      size={1}
      style={{...MENU_ICON_STYLE, ...(color ? {color} : {}), visibility}}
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
  /** The mark's colour (the variant colour, or muted); else the menu's icon colour. */
  markColor?: string
  onOpen: () => void
  testId: string
  value: string
}): JSX.Element {
  const {label, mark, markColor, markHidden, onOpen, testId, value} = props
  return (
    <Card
      as="button"
      data-testid={testId}
      onClick={onOpen}
      radius={2}
      // A button brings the browser's own padding; zero it, so the row lays out like the
      // headings and menu items, with its spacing on the content inside
      style={{width: '100%', textAlign: 'left', padding: 0, border: 0, font: 'inherit'}}
      type="button"
    >
      <Flex alignItems="center" gap={2} paddingLeft={3} paddingRight={3} paddingY={3}>
        {/* The menu items' icon column: 4px after a 25px glyph box pulled in by 0.375rem */}
        <Box paddingRight={1}>
          <MenuMark color={markColor} hidden={markHidden} mark={mark} />
        </Box>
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
