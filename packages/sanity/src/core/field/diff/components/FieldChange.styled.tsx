import {clsx} from 'clsx'
import {type ComponentProps} from 'react'

import {diffBorder, fieldChangeContainer} from './FieldChange.css'

export function FieldChangeContainer(props: ComponentProps<'div'>) {
  const {className, ...rest} = props

  return <div {...rest} className={clsx(fieldChangeContainer, className)} />
}

export function DiffBorder(props: ComponentProps<'div'>) {
  const {className, ...rest} = props

  return <div {...rest} className={clsx(diffBorder, className)} />
}
