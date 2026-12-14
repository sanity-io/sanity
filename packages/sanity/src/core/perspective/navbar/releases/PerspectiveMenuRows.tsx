import {ChevronLeftIcon} from '@sanity/icons/ChevronLeft'
import {ChevronRightIcon} from '@sanity/icons/ChevronRight'
import {Card} from '@sanity/ui'
import {type JSX, type ReactNode} from 'react'
import {Box, Flex, Icon, Text} from 'ui5'

/**
 * Rows of the navbar perspective menu that change what the menu shows instead of picking
 * something. They are buttons, not menu items: a menu item closes the menu when clicked.
 */

/**
 * One dimension of the view, summarised in a row: its label, the current value, and a chevron
 * that opens the dimension's full list in place.
 *
 * @internal
 */
export function PerspectiveMenuSummaryRow(props: {
  icon?: ReactNode
  label: string
  onOpen: () => void
  testId: string
  value: string
}): JSX.Element {
  const {icon, label, onOpen, testId, value} = props
  return (
    <Card
      as="button"
      data-testid={testId}
      onClick={onOpen}
      padding={1}
      radius={2}
      style={{width: '100%', textAlign: 'left'}}
      type="button"
    >
      <Flex alignItems="center" gap={1}>
        <Box flexShrink={0} paddingX={3} paddingY={2} style={{width: 92}}>
          <Text as="div" muted size={1} trim style={{color: 'var(--card-muted-fg-color)'}}>
            {label}
          </Text>
        </Box>
        <Flex alignItems="center" flexBasis="0%" flexGrow={1} gap={2} minWidth="0" paddingY={2}>
          {icon}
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
        </Flex>
        <Box flexShrink={0} padding={2}>
          <Icon icon={ChevronRightIcon} size={1} style={{color: 'var(--card-muted-fg-color)'}} />
        </Box>
      </Flex>
    </Card>
  )
}

/**
 * The heading of a dimension's full list, with the way back to the menu's first view.
 *
 * @internal
 */
export function PerspectiveMenuBackRow(props: {
  label: string
  onBack: () => void
  testId: string
}): JSX.Element {
  const {label, onBack, testId} = props
  return (
    <Card
      as="button"
      data-testid={testId}
      onClick={onBack}
      padding={1}
      radius={2}
      style={{width: '100%', textAlign: 'left'}}
      type="button"
    >
      <Flex alignItems="center" gap={1}>
        <Box flexShrink={0} padding={2}>
          <Icon icon={ChevronLeftIcon} size={1} style={{color: 'var(--card-muted-fg-color)'}} />
        </Box>
        <Text as="div" size={1} trim weight="medium" style={{color: 'var(--card-fg-color)'}}>
          {label}
        </Text>
      </Flex>
    </Card>
  )
}
