import {clsx} from 'clsx'
import {type ComponentProps} from 'react'

import {header} from './Header.css'

export function Header({className, ...props}: ComponentProps<'div'>) {
  return <div {...props} className={clsx(header, className)} />
}
