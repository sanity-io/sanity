import {type RefAttributes} from 'react'

import {
  TextInput,
  type TextInputProps,
} from '../../../../../../../ui-components/textInput/TextInput'
import {CustomTextInputBox} from './CustomTextInputBox'

interface CustomTextInputProps extends TextInputProps {
  $background?: boolean
  $smallClearButton?: boolean
}

export function CustomTextInput(props: CustomTextInputProps & RefAttributes<HTMLInputElement>) {
  const {ref, $background, $smallClearButton, ...rest} = props

  return (
    <CustomTextInputBox $background={$background} $smallClearButton={$smallClearButton}>
      <TextInput {...rest} ref={ref} />
    </CustomTextInputBox>
  )
}
