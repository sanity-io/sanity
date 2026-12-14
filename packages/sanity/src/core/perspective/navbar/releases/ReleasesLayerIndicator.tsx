import * as stylex from '@stylexjs/stylex'
import {type HTMLProps, type RefAttributes} from 'react'

import {Box, type BoxProps, sx} from '../../../../kit'

// Without variants: the centre of the release avatar. The variants beta's menu sets
// `--releases-indicator-left` to 16px, the centre of its 21px leading column less half the line's
// width (`releasesMenuVariantsLayout`).
const INDICATOR_LEFT = 'var(--releases-indicator-left, 20px)'

const styles = stylex.create({
  root: {
    position: 'relative',
  },
  /** A segment of the stack line. It never takes a press: the row under it does. */
  line: {
    position: 'absolute',
    left: INDICATOR_LEFT,
    width: 1,
    backgroundColor: 'var(--card-border-color)',
    pointerEvents: 'none',
  },
  /** The join between this row and the next, across the gap between them. */
  join: {
    top: '100%',
    height: 4,
  },
  /** Taller where the default perspective joins the section below it. */
  joinDefaultPerspective: {
    height: 'calc(4px + 12px)',
  },
  /** The line above the 16.5px mark of the row, where the row's dot sits. */
  above: {
    top: 0,
    height: '16.5px',
  },
  /** Reaches 1.7px past the mark, so the end of the last line meets the dot (5px less 1.6px, halved). */
  aboveLast: {
    height: 'calc(16.5px + 1.7px)',
    borderBottomLeftRadius: 1,
    borderBottomRightRadius: 1,
  },
  /** The line below the mark, to the bottom of the row. */
  below: {
    top: '16.5px',
    bottom: 0,
  },
  /** Starts 3px above the mark, with a rounded top. */
  belowFirst: {
    top: '13.5px',
    borderTopLeftRadius: 1,
    borderTopRightRadius: 1,
  },
  label: {
    position: 'relative',
    // 4px padding + 33px release indicator width + 4px gap. The variants beta's menu starts the
    // label where its release titles start, 33px (releasesMenuVariantsLayout).
    paddingLeft: 'var(--releases-label-indent, 41px)',
  },
  labelLine: {
    position: 'absolute',
    left: INDICATOR_LEFT,
    top: -8,
    bottom: -4,
    width: 1,
    backgroundColor: 'var(--card-border-color)',
  },
})

interface ReleasesMenuItemIndicatorProps
  extends Omit<HTMLProps<HTMLDivElement>, 'ref' | 'as'>, RefAttributes<HTMLDivElement> {
  /** The row is on the stack line, between the first and the last selected layer. */
  inRange: boolean
  first: boolean
  last: boolean
  isDefaultPerspective: boolean
}

/**
 * Wraps a row of the releases menu, and draws its part of the line that joins the selected
 * perspective to the layers under it. The segments are siblings of the row's content and take no
 * presses, so the row is the only target.
 */
export function ReleasesMenuItemIndicator(props: ReleasesMenuItemIndicatorProps) {
  const {children, className, style, inRange, first, last, isDefaultPerspective, ...rest} = props

  return (
    <div {...rest} {...sx(styles.root, className, style)}>
      {children}
      {inRange && !first && (
        <div aria-hidden {...stylex.props(styles.line, styles.above, last && styles.aboveLast)} />
      )}
      {inRange && !last && (
        <div aria-hidden {...stylex.props(styles.line, styles.below, first && styles.belowFirst)} />
      )}
      {inRange && !last && (
        <div
          aria-hidden
          {...stylex.props(
            styles.line,
            styles.join,
            isDefaultPerspective && styles.joinDefaultPerspective,
          )}
        />
      )}
    </div>
  )
}

type ReleasesMenuLabelIndicatorProps = Omit<BoxProps, 'paddingLeft'> & {
  /** Draws the stack line through the label. */
  withinRange: boolean
}

/** The label of a type section, with the stack line running through it when it is in range. */
export function ReleasesMenuLabelIndicator(props: ReleasesMenuLabelIndicatorProps) {
  const {children, withinRange, ...rest} = props

  return (
    <Box {...rest} xstyle={styles.label}>
      {withinRange && <div aria-hidden {...stylex.props(styles.labelLine)} />}
      {children}
    </Box>
  )
}
