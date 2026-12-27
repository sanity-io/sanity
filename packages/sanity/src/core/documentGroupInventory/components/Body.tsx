import {clsx} from 'clsx'
import {type ComponentProps} from 'react'

import {body} from './Body.css'

export function Body(props: ComponentProps<'div'>) {
  const {className, ...rest} = props

  return <div {...rest} className={clsx(body, className)} />
}
