import {clsx} from 'clsx'
import {type ComponentProps} from 'react'

import {Button} from '../../../ui-kit'
import {chipButton, chipButtonContainer} from './documentHeader/styles.css'

/**
 * @internal
 */
export function Chip(props: ComponentProps<typeof Button>) {
  const {className, ref, ...rest} = props
  return (
    <span className={chipButtonContainer}>
      <Button
        ref={ref}
        paddingY={2}
        paddingLeft={2}
        paddingRight={3}
        gap={2}
        radius="full"
        {...rest}
        className={clsx(chipButton, className)}
      />
    </span>
  )
}
