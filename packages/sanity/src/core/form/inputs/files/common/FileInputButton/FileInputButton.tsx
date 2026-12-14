import {clsx} from 'clsx'
import {type ChangeEvent, type HTMLProps, useCallback, useId, type RefAttributes} from 'react'

import {Button, type ButtonProps} from '../../../../../../ui-components/button/Button'
import {fileButton} from './FileInputButton.css'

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
    className,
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
    <Button
      {...rest}
      as="label"
      className={clsx(fileButton, className)}
      htmlFor={id}
      disabled={disabled}
    >
      {/* Visibly hidden input */}
      <input
        data-testid="file-button-input"
        accept={accept}
        capture={capture}
        id={id}
        multiple={multiple}
        onChange={handleChange}
        ref={forwardedRef}
        type="file"
        value=""
        disabled={disabled}
      />
    </Button>
  )
}
