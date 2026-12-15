import {clsx} from 'clsx'
import {type ComponentProps} from 'react'

import {TextInput} from '../../../../ui-kit'
import {timeInput} from './TimeInput.css'

export function TimeInput(props: ComponentProps<typeof TextInput>) {
  const {className, ...rest} = props

  return <TextInput {...rest} type="time" className={clsx(timeInput, className)} />
}
