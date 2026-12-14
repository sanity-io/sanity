import {type StringInputProps} from '../types/inputProps'
import {NativeTextField} from './common/nativeControls'

/**
 *
 * @hidden
 * @beta
 */
export type EmailInputProps = StringInputProps

/**
 * @hidden
 * @beta
 */
export function EmailInput(props: EmailInputProps) {
  const {validationError, elementProps} = props
  return (
    <NativeTextField
      {...elementProps}
      type="email"
      inputMode="email"
      customValidity={validationError}
    />
  )
}
