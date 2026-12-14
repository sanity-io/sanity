import * as stylex from '@stylexjs/stylex'
import {type ComponentProps} from 'react'

import {TextInput} from '../../../../kit'
import {sx} from '../../../../kit/sx'

const styles = stylex.create({
  timeInput: {
    lineHeight: 1,
  },
})

export function TimeInput(props: ComponentProps<typeof TextInput>) {
  const {className, style, ...rest} = props

  return <TextInput {...rest} type="time" {...sx(styles.timeInput, className, style)} />
}
