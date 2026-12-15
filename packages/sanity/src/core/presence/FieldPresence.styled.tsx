import {clsx} from 'clsx'
import {type ComponentProps} from 'react'

import {Flex} from '../../ui-kit'
import {AVATAR_SIZE} from './constants'
import {flexWrapper, innerBox} from './FieldPresence.css'

export function FlexWrapper(props: ComponentProps<typeof Flex>) {
  const {className, ...rest} = props
  return <Flex {...rest} className={clsx(flexWrapper, className)} />
}

export function InnerBox(props: ComponentProps<typeof Flex>) {
  const {className, style, ...rest} = props
  return (
    <Flex {...rest} className={clsx(innerBox, className)} style={{height: AVATAR_SIZE, ...style}} />
  )
}
