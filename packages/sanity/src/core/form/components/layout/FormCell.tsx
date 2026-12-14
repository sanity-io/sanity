import {clsx} from 'clsx'
import {type ComponentProps} from 'react'

import {formCell} from './formGutter.css'
import {type FormArea} from './FormRow'

interface Props extends ComponentProps<'div'> {
  $area: FormArea
}

/**
 * @internal
 */
export function FormCell({$area, className, ...props}: Props) {
  return <div {...props} className={clsx(formCell[$area], className)} />
}
