import {type StringInputProps} from '../../../types/inputProps'
import {NativeTextField} from '../../common/nativeControls'

/**
 * This is the default string input implementation, powered by a native text input. It
 * will likely be superseded by the Portable Text Editor based implementation in the future.
 *
 * @hidden
 * @beta
 */
export function StringInputBasic(props: StringInputProps) {
  const {validationError, elementProps} = props
  return (
    <NativeTextField
      {...elementProps}
      customValidity={validationError}
      data-testid="string-input"
    />
  )
}
