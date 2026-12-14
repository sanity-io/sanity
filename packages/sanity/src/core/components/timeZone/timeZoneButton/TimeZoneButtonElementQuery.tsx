import * as stylex from '@stylexjs/stylex'
import {type HTMLProps, type RefAttributes} from 'react'

const styles = stylex.create({
  // Lets `TimeZoneButton` choose between its small and large button by the width of this element
  // rather than the viewport's. The `width: 100%` is required: `container-type: inline-size`
  // imposes size containment, so without a definite width the element would collapse.
  root: {
    containerType: 'inline-size',
    width: '100%',
  },
})

/**
 * The container `TimeZoneButton` measures when it uses element queries.
 *
 * @internal
 */
export function TimeZoneButtonElementQuery(
  props: Omit<HTMLProps<HTMLDivElement>, 'ref'> & RefAttributes<HTMLDivElement>,
) {
  const {className, style, ...rest} = props
  const {className: rootClassName, style: rootStyle} = stylex.props(styles.root)

  return (
    <div
      data-ui="ElementQuery"
      {...rest}
      className={[rootClassName, className].filter(Boolean).join(' ')}
      style={{...rootStyle, ...style}}
    />
  )
}

export default TimeZoneButtonElementQuery
