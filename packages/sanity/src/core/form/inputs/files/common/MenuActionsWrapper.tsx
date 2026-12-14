import {clsx} from 'clsx'
import {type ComponentProps} from 'react'
import {Flex} from 'ui5'

import {menuActionsWrapper} from './MenuActionsWrapper.css'

export function MenuActionsWrapper(props: ComponentProps<typeof Flex>) {
  const {className, ...rest} = props
  return (
    <Flex
      flexWrap="wrap"
      alignItems="center"
      {...rest}
      className={clsx(menuActionsWrapper, className)}
    />
  )
}
