import {type ElementType} from 'react'

import {type GapProps} from '../../props'
import {Flex} from '../Flex/Flex'
import {type BoxOwnProps, type Polymorphic} from '../types'

/** @internal */
export type HStackProps<T extends ElementType = 'div'> = Polymorphic<
  T,
  BoxOwnProps & Pick<GapProps, 'gap'> & {as?: T}
>

/**
 * An inline `Flex` that centres its children on the cross axis and wraps them, `gap` apart.
 * @internal
 */
export function HStack<T extends ElementType = 'div'>(props: HStackProps<T>) {
  return (
    <Flex
      data-ui="HStack"
      display="inline-flex"
      alignItems="center"
      flexWrap="wrap"
      {...(props as object)}
    />
  )
}
