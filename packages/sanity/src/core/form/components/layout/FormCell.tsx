import * as stylex from '@stylexjs/stylex'
import {type ComponentProps} from 'react'

import {sx} from '../../../../kit/sx'
import {type FormArea} from './FormRow'

const styles = stylex.create({
  cell: {
    minWidth: 0,
  },
  area: (gridArea: string) => ({gridArea}),
})

interface Props extends ComponentProps<'div'> {
  $area: FormArea
}

/**
 * @internal
 */
export function FormCell(props: Props) {
  const {$area, className, style, ...rest} = props

  return <div {...rest} {...sx([styles.area($area), styles.cell], className, style)} />
}
