import {clsx} from 'clsx'
import {type ComponentProps} from 'react'

import {Badge} from '../../../../ui-kit'
import {statusBadge} from './StatusBadge.css'

export function StatusBadge(props: ComponentProps<typeof Badge>) {
  const {className, ...rest} = props
  return <Badge {...rest} className={clsx(statusBadge, className)} />
}
