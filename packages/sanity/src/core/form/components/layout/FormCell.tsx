import {clsx} from 'clsx'
import {type ComponentProps} from 'react'

import {type FormArea} from './FormRow'
import {formCell, formCellArea} from './FormRow.css'

interface Props extends ComponentProps<'div'> {
  $area: FormArea
}

/**
 * @internal
 */
export function FormCell(props: Props) {
  const {$area, className, ...rest} = props
  return <div {...rest} className={clsx(formCell, formCellArea[$area], className)} />
}
