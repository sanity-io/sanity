import {primitives, semantic} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import * as stylex from '@stylexjs/stylex'
import {type HTMLProps, type RefAttributes} from 'react'

const styles = stylex.create({
  divider: {
    borderWidth: 0,
    borderTopWidth: 1,
    borderTopStyle: 'solid',
    borderTopColor: semantic['--sanity-color-surface-default-border'],
    flexShrink: 0,
    height: 0,
    margin: 0,
    marginBlock: primitives['--sanity-space-0'],
  },
})

/** @internal */
export type MenuDividerProps = Omit<HTMLProps<HTMLHRElement>, 'as' | 'children'> &
  RefAttributes<HTMLHRElement>

/**
 * A line between the rows of a `Menu`.
 *
 * @internal
 */
export function MenuDivider(props: MenuDividerProps) {
  const {className, ref, style, ...rest} = props
  const {className: dividerClassName, style: dividerStyle} = stylex.props(styles.divider)

  return (
    <hr
      {...rest}
      className={[dividerClassName, className].filter(Boolean).join(' ')}
      data-ui="MenuDivider"
      ref={ref}
      style={{...dividerStyle, ...style}}
    />
  )
}
