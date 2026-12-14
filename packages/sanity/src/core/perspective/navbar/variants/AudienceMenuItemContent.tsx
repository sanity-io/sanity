import {Text} from '@astryxdesign/core/Text'
import * as stylex from '@stylexjs/stylex'
import {type ReactNode} from 'react'

const styles = stylex.create({
  root: {
    alignItems: 'center',
    display: 'flex',
    gap: 4,
  },
  // It is the box a release row's avatar takes in the releases menu, a size 2 icon (25px) less its
  // `-0.4375rem` margins, so the rows of both pickers are as tall and their titles start at the
  // same inset.
  markColumn: {
    flexShrink: 0,
    paddingBlock: 8,
    paddingInline: 12,
  },
  markSlot: {
    alignItems: 'center',
    display: 'flex',
    height: 11,
    justifyContent: 'center',
    width: 11,
  },
  titleColumn: {
    flexBasis: '0%',
    flexGrow: 1,
    minWidth: 0,
    paddingBlock: 8,
    paddingRight: 8,
  },
  titleColumnWithTrailing: {
    paddingRight: 4,
  },
  // A flex item keeps its content width unless told otherwise: without `minWidth: 0` the title
  // would not shrink, so it would never truncate
  title: {
    color: 'inherit',
    minWidth: 0,
  },
  // The box a size 1 icon takes (21px), and it never shrinks, so the title truncates before it
  // instead of running under it
  trailingSlot: {
    alignItems: 'center',
    display: 'flex',
    flexShrink: 0,
    height: 21,
    justifyContent: 'center',
    marginInlineEnd: 4,
    width: 21,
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
    <div data-testid="audience-menu-item-content" {...stylex.props(styles.root)}>
      <div {...stylex.props(styles.markColumn)}>
        <span {...stylex.props(styles.markSlot)}>{mark}</span>
      </div>
      <div
        {...stylex.props(styles.titleColumn, Boolean(trailing) && styles.titleColumnWithTrailing)}
      >
        <Text
          as="div"
          data-testid="audience-menu-item-title"
          hasCapsize
          hasTruncateTooltip={false}
          maxLines={1}
          type="supporting"
          weight="medium"
          xstyle={styles.title}
        >
          {title}
        </Text>
      </div>
      {trailing && (
        <span data-testid="audience-menu-item-trailing" {...stylex.props(styles.trailingSlot)}>
          {trailing}
        </span>
      )}
    </div>
  )
}
