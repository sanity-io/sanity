import {ChevronLeftIcon} from '@sanity/icons/ChevronLeft'
import {ChevronRightIcon} from '@sanity/icons/ChevronRight'
import {Card} from '@sanity/ui'
import {type JSX} from 'react'
import {Box, Flex, Icon, type IconProps, Text} from 'ui5'

/**
 * The footer menu items' icon style, so the menu's own rows put their marks in the same column.
 *
 * @internal
 */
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
        <Box paddingRight={1}>
          <Icon
            aria-hidden={markHidden}
            icon={mark}
            size={1}
            style={markHidden ? {...MENU_ICON_STYLE, visibility: 'hidden'} : MENU_ICON_STYLE}
          />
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
 * The heading of a dimension's full list, with the way back to the menu's first view: the chevron,
 * then the dimension's mark and name as on its row, in the same columns as the menu items.
 *
 * @internal
 */
export function PerspectiveMenuBackRow(props: {
  /** The dimension's mark, as on its row in the first view. */
  mark: IconProps['icon']
  label: string
  onBack: () => void
  testId: string
}): JSX.Element {
  const {label, mark, onBack, testId} = props
  return (
    <Card
      as="button"
      data-testid={testId}
      onClick={onBack}
      paddingLeft={3}
      paddingRight={3}
      paddingY={3}
      radius={2}
      style={{width: '100%', textAlign: 'left'}}
      type="button"
    >
      <Flex alignItems="center" gap={2}>
        <Box paddingRight={1}>
          <Icon icon={ChevronLeftIcon} size={1} style={MENU_ICON_STYLE} />
        </Box>
        <Box paddingRight={1}>
          <Icon icon={mark} size={1} style={MENU_ICON_STYLE} />
        </Box>
        <Text as="div" size={1} trim weight="medium" style={{color: 'var(--card-fg-color)'}}>
          {label}
        </Text>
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
