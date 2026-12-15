import {clsx} from 'clsx'
import {type ComponentProps} from 'react'

import {header} from './Header.css'

export function Header(props: ComponentProps<'div'>) {
  const {className, ...rest} = props
  return <div {...rest} className={clsx(header, className)} />
}
