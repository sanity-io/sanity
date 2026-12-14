import * as stylex from '@stylexjs/stylex'
import {type ChangeEvent, type HTMLProps, useCallback, useId, type RefAttributes} from 'react'

import {type ButtonProps} from '../../../../../../ui-components/button/Button'
import {FileButton} from './styles'

// The input fills the button, invisibly. The button's text and icon don't take pointer events,
// so a press lands on the button, which is the label of the input.
const styles = stylex.create({
  input: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: '100%',
    height: '100%',
    minWidth: 0,
    display: 'block',
    appearance: 'none',
    padding: 0,
    margin: 0,
    borderStyle: 'none',
    opacity: 0,
    overflow: 'clip',
  },
})

export type FileInputButtonProps = ButtonProps & {
  accept?: string
  capture?: 'user' | 'environment'
  multiple?: boolean
  onSelect?: (files: File[]) => void
  disabled?: boolean
}

export function FileInputButton(
  props: FileInputButtonProps &
    Omit<HTMLProps<HTMLButtonElement>, 'as' | 'ref' | 'type' | 'value' | 'onSelect'> &
    RefAttributes<HTMLInputElement>,
) {
  // `text` and `icon` stay in `rest` so the ButtonWithText | IconButton union
  // stays correlated when spread onto the styled component.
  const {
    ref: forwardedRef,
    id: idProp,
    accept,
    capture,
    multiple,
    onSelect,
    disabled,
    ...rest
  } = props
  const id = `${idProp || ''}-${useId()}`

  const handleChange = useCallback(
    (event: ChangeEvent<HTMLInputElement>) => {
      if (onSelect && event.target.files) {
        onSelect(Array.from(event.target.files))
      }
    },
    [onSelect],
  )

  return (
    <FileButton {...rest} htmlFor={id} disabled={disabled}>
      {/* Visibly hidden input */}
      <input
        data-testid="file-button-input"
        accept={accept}
        capture={capture}
        {...stylex.props(styles.input)}
        id={id}
        multiple={multiple}
        onChange={handleChange}
        ref={forwardedRef}
        type="file"
        value=""
        disabled={disabled}
      />
    </FileButton>
  )
}
