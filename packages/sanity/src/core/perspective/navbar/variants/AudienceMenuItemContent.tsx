import {type ReactNode} from 'react'

import {Box, Flex, Text} from '../../../../ui-kit'
import {audienceMarkSlot, audienceTrailingSlot} from './VariantsMenu.css'

/**
 * The content of an audience row, laid out like a release row of the releases menu
 * (`ReleasesMenuItem`) so both pickers have the same row height and title inset: a leading column
 * for the mark, then the title, then any trailing icon in a column of its own.
 *
 * The row is one line: the title takes the space that is left and ends in an ellipsis, so it never
 * runs under the trailing icon or the detail link (`renderWithDetailLinkSpace` reserves the link's
 * space). The columns are centred on the line, so an icon sits level with the title.
 *
 * @internal
 */
export function AudienceMenuItemContent(props: {
  mark?: ReactNode
  title: string
  trailing?: ReactNode
}) {
  const {mark, title, trailing} = props

  return (
    <Flex alignItems="center" gap={1} data-testid="audience-menu-item-content">
      <Box flexShrink={0} paddingX={3} paddingY={2}>
        <span className={audienceMarkSlot}>{mark}</span>
      </Box>
      <Box flexBasis="0%" flexGrow={1} minWidth="0" paddingY={2} paddingRight={trailing ? 1 : 2}>
        <Text
          as="div"
          data-testid="audience-menu-item-title"
          size={1}
          // A flex item keeps its content width unless told otherwise: without `minWidth: 0` the
          // title would not shrink, so it would never truncate
          style={{color: 'var(--card-fg-color)', minWidth: 0}}
          trim
          truncate={1}
          weight="medium"
        >
          {title}
        </Text>
      </Box>
      {trailing && (
        <span className={audienceTrailingSlot} data-testid="audience-menu-item-trailing">
          {trailing}
        </span>
      )}
    </Flex>
  )
}
