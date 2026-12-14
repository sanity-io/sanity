import {clsx} from 'clsx'
import {type ComponentProps} from 'react'

import {Button} from '../../../ui-components/button/Button'
import {chip, chipContainer} from './Chip.css'

/**
 * @internal
 */
export function Chip(props: ComponentProps<typeof Button>) {
  const {ref, className, ...rest} = props
  return (
    <span className={chipContainer}>
      <Button
        ref={ref}
        paddingY={2}
        paddingLeft={2}
        radius="full"
        {...rest}
        className={clsx(chip, className)}
      />
    </span>
  )
}
