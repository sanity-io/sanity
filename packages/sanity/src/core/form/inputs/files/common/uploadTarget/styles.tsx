import {clsx} from 'clsx'
import {type ComponentProps} from 'react'

import {Layer} from '../../../../../../ui-kit'
import {overlay} from './styles.css'

export function Overlay(props: ComponentProps<typeof Layer>) {
  const {className, ...rest} = props
  return <Layer {...rest} className={clsx(overlay, className)} />
}
