import * as stylex from '@stylexjs/stylex'
import {type ComponentProps} from 'react'

import {Button} from '../../../kit'
import {chipStyles} from './documentHeader/styles'

/**
 * @internal
 */
export function Chip(props: ComponentProps<typeof Button>) {
  const {ref, ...rest} = props
  return (
    <span {...stylex.props(chipStyles.container)}>
      <Button
        ref={ref}
        paddingY={2}
        paddingLeft={2}
        paddingRight={3}
        gap={2}
        radius="full"
        xstyle={chipStyles.button}
        {...rest}
      />
    </span>
  )
}
