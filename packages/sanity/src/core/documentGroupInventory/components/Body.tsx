import {clsx} from 'clsx'
import {type ComponentProps} from 'react'

import {body} from './Body.css'

export function Body({className, ...props}: ComponentProps<'div'>) {
  return <div {...props} className={clsx(body, className)} />
}
