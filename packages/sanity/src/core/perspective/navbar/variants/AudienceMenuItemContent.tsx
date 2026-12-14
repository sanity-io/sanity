import {primitives} from '@repo/eval-sanity-theme/stylex/tokens.stylex.ts'
import * as stylex from '@stylexjs/stylex'
import {type ReactNode} from 'react'

import {Box, Flex, Text} from '../../../../kit'

const styles = stylex.create({
  /**
   * The leading column of an audience row. It is the box a release row's avatar takes in the
   * releases menu, a size 2 icon (25px) less its `-0.4375rem` margins, so the rows of both pickers
   * are as tall and their titles start at the same inset.
   */
  audienceMarkSlot: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: 11,
    height: 11,
  },
  /**
   * The trailing column of an audience row, for an icon such as the condition mismatch warning.
   * The box a size 1 icon takes (21px), and it never shrinks, so the title truncates before it
   * instead of running under it.
   */
  audienceTrailingSlot: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
    width: 21,
    height: 21,
    marginInlineEnd: primitives['--sanity-space-1'],
  },
})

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
        <span {...stylex.props(styles.audienceMarkSlot)}>{mark}</span>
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
        <span
          {...stylex.props(styles.audienceTrailingSlot)}
          data-testid="audience-menu-item-trailing"
        >
          {trailing}
        </span>
      )}
    </Flex>
  )
}
