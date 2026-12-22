import {clsx} from 'clsx'
import {type CSSProperties} from 'react'
import {Box, type BoxProps, Flex, type FlexProps} from 'ui5'

import {listWrapper, listWrapperMaxHeightVar, root, rootVisible} from './timeline.css'

export function ListWrapper(props: FlexProps & {$maxHeight: string}) {
  const {$maxHeight, className, style, ...rest} = props
  return (
    <Flex
      {...rest}
      className={clsx(listWrapper, className)}
      style={{[listWrapperMaxHeightVar]: $maxHeight, ...style} as CSSProperties}
    />
  )
}

export function Root(props: BoxProps & {$visible?: boolean}) {
  const {$visible, className, ...rest} = props
  return <Box {...rest} className={clsx(root, $visible && rootVisible, className)} />
}
