import * as stylex from '@stylexjs/stylex'
import {type CSSProperties, type HTMLProps, type ReactNode, type RefAttributes} from 'react'

// Without variants: the centre of the release avatar. The variants beta's menu sets
// `--releases-indicator-left` to 16px, the centre of its 21px leading column less half the line's
// width (`releasesMenuVariantsLayout`).
const INDICATOR_LEFT_OFFSET = 20
const INDICATOR_WIDTH = 1
const INDICATOR_BOTTOM_OFFSET = 4
const INDICATOR_IN_RANGE_HEIGHT = 16.5

const itemStyles = stylex.create({
  // The line runs through the row as two pseudo-elements of the row's wrapper, which is as tall as
  // the menu item it holds: the part above the dot, and the part below it. The part below goes on
  // into the gap under the row, to meet the next row's line.
  root: {
    '::before': {
      backgroundColor: 'var(--card-border-color)',
      borderBottomLeftRadius: 'var(--ind-before-radius, 0)',
      borderBottomRightRadius: 'var(--ind-before-radius, 0)',
      content: '""',
      display: 'var(--ind-before-display, none)',
      height: INDICATOR_IN_RANGE_HEIGHT,
      left: `var(--releases-indicator-left, ${INDICATOR_LEFT_OFFSET}px)`,
      paddingBottom: 'var(--ind-before-padding, 0)',
      pointerEvents: 'none',
      position: 'absolute',
      top: 0,
      width: INDICATOR_WIDTH,
    },
    '::after': {
      backgroundColor: 'var(--card-border-color)',
      borderTopLeftRadius: 'var(--ind-after-radius, 0)',
      borderTopRightRadius: 'var(--ind-after-radius, 0)',
      bottom: 'var(--ind-after-bottom, 0)',
      content: '""',
      display: 'var(--ind-after-display, none)',
      left: `var(--releases-indicator-left, ${INDICATOR_LEFT_OFFSET}px)`,
      marginTop: 'var(--ind-after-margin-top, 0)',
      pointerEvents: 'none',
      position: 'absolute',
      top: INDICATOR_IN_RANGE_HEIGHT,
      width: INDICATOR_WIDTH,
    },
    'position': 'relative',
  },
})

const labelStyles = stylex.create({
  // 4px padding + 33px release indicator width + 4px gap. The variants beta's menu starts the
  // label where its release titles start, 33px (releasesMenuVariantsLayout).
  root: {
    paddingBottom: 4,
    paddingLeft: 'var(--releases-label-indent, 41px)',
    paddingTop: 12,
    position: 'relative',
  },
  withinRange: {
    '::before': {
      backgroundColor: 'var(--card-border-color)',
      bottom: -INDICATOR_BOTTOM_OFFSET,
      content: '""',
      display: 'block',
      left: `var(--releases-indicator-left, ${INDICATOR_LEFT_OFFSET}px)`,
      position: 'absolute',
      top: -8,
      width: INDICATOR_WIDTH,
    },
  },
})

/** The stack line through a release row: the row's lines and the gap under it. */
export function ReleasesMenuItemIndicator({
  children,
  first,
  inRange,
  isDefaultPerspective,
  last,
  style,
  ...rest
}: {
  children?: ReactNode
  inRange: boolean
  last: boolean
  first: boolean
  isDefaultPerspective: boolean
} & Omit<HTMLProps<HTMLDivElement>, 'children'> &
  RefAttributes<HTMLDivElement>) {
  const lineStyle: CSSProperties = {}
  if (inRange) {
    // The first row has no line above its dot, and the last none below it. The line below the
    // first row starts 3px above the dot's centre to round its top end.
    Object.assign(lineStyle, {
      '--ind-before-display': first ? 'none' : 'block',
      '--ind-after-display': last ? 'none' : 'block',
      '--ind-after-bottom': last
        ? undefined
        : isDefaultPerspective
          ? `calc(${INDICATOR_BOTTOM_OFFSET}px * -1 - 12px)`
          : `${-INDICATOR_BOTTOM_OFFSET}px`,
      '--ind-after-margin-top': first ? '-3px' : undefined,
      '--ind-after-radius': first ? `${INDICATOR_WIDTH}px` : undefined,
      // dot diameter (5px) - 1.6px stroke divided by 2
      '--ind-before-padding': last ? '1.7px' : undefined,
      '--ind-before-radius': last ? `${INDICATOR_WIDTH}px` : undefined,
    })
  }

  return (
    <div
      {...rest}
      {...stylex.props(itemStyles.root, stylex.defaultMarker())}
      style={{...lineStyle, ...style}}
    >
      {children}
    </div>
  )
}

export function ReleasesMenuLabelIndicator({
  children,
  withinRange,
}: {
  children?: ReactNode
  withinRange: boolean
}) {
  return (
    <div {...stylex.props(labelStyles.root, withinRange && labelStyles.withinRange)}>
      {children}
    </div>
  )
}
