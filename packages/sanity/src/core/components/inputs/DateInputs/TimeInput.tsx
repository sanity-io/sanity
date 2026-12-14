import {clsx} from 'clsx'

import {TextInput, type TextInputProps} from '../../../../ui-components/textInput/TextInput'
import {timeInput} from './TimeInput.css'

export function TimeInput(props: Omit<TextInputProps, 'type'>) {
  const {className, ...rest} = props

  return <TextInput {...rest} type="time" className={clsx(timeInput, className)} />
}
