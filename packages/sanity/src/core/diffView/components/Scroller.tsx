import {clsx} from 'clsx/lite'
import {type ComponentProps} from 'react'

import {scroller} from './Scroller.css'

export function Scroller(props: ComponentProps<'div'>) {
  const {className, ...rest} = props
  return <div {...rest} className={clsx(scroller, className)} />
}
