import * as stylex from '@stylexjs/stylex'
import {type ComponentProps, memo} from 'react'

import {mergeStyleXProps} from '../mergeStyleXProps'
import {type FormArea} from './FormRow'

interface Props extends ComponentProps<'div'> {
  $area: FormArea
}

const styles = stylex.create({
  root: {
    minWidth: 0,
  },
  gutterStart: {gridArea: 'gutterStart'},
  body: {gridArea: 'body'},
  gutterEnd: {gridArea: 'gutterEnd'},
})

/**
 * @internal
 */
export const FormCell = memo(function FormCell({$area, className, style, ...rest}: Props) {
  const sx = stylex.props(styles.root, styles[$area])

  return <div {...rest} {...mergeStyleXProps(sx, {className, style})} />
})
