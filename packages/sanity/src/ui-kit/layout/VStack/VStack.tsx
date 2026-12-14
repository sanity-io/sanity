import {type ElementType} from 'react'

import {type GapProps} from '../../props'
import {Flex} from '../Flex/Flex'
import {type BoxOwnProps, type Polymorphic} from '../types'

/** @internal */
export type VStackProps<T extends ElementType = 'div'> = Polymorphic<
  T,
  BoxOwnProps & Pick<GapProps, 'gap'> & {as?: T}
>

/**
 * A `Flex` that stacks its children in a column, `gap` apart.
 * @internal
 */
export function VStack<T extends ElementType = 'div'>(props: VStackProps<T>) {
  return <Flex data-ui="VStack" flexDirection="column" {...(props as object)} />
}
