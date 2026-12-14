import {Icon} from '@astryxdesign/core/Icon'
import {SelectIcon} from '@sanity/icons/Select'
import * as stylex from '@stylexjs/stylex'
import {clsx} from 'clsx'
import {type RefAttributes, type SelectHTMLAttributes} from 'react'

import {styles as inputStyles} from './StudioInput'

const styles = stylex.create({
  root: {
    display: 'block',
    position: 'relative',
    width: '100%',
  },
  select: {
    paddingRight: '2.25rem',
    textOverflow: 'ellipsis',
  },
  icon: {
    color: 'var(--card-icon-color)',
    pointerEvents: 'none',
    position: 'absolute',
    right: 0,
    top: '50%',
    transform: 'translate(-0.5rem, -50%)',
  },
})

/** @internal */
export interface StudioSelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  /** A theme text size index (0 to 4). */
  fontSize?: number
  /** A theme space index. */
  padding?: number
  /** A theme radius index. */
  radius?: number
}

/**
 * A native select in the studio's input colours, for the month picker of the calendar.
 *
 * @internal
 */
export function StudioSelect(props: StudioSelectProps & RefAttributes<HTMLSelectElement>) {
  const {className, fontSize = 2, padding = 3, radius = 3, style, ...rest} = props
  const {className: selectClassName, style: selectStyle} = stylex.props(
    inputStyles.input,
    inputStyles.focused,
    inputStyles.fontSize(fontSize),
    inputStyles.padding(padding),
    inputStyles.radius(radius),
    props.disabled && inputStyles.disabled,
    styles.select,
  )

  return (
    <span data-ui="Select" {...stylex.props(styles.root)}>
      <select
        {...rest}
        className={clsx(selectClassName, className)}
        style={{...selectStyle, ...style}}
      />
      <span {...stylex.props(styles.icon)}>
        <Icon icon={SelectIcon} size="sm" />
      </span>
    </span>
  )
}
