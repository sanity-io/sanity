import {primitives, semantic} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import * as stylex from '@stylexjs/stylex'
import {type ChangeEvent, type HTMLProps, useCallback, useId, type RefAttributes} from 'react'

import {Button, type ButtonProps} from '../../../../../../ui-components/button/Button'

// A `fieldset` is the one element a disabled state reaches the file input and its test id through
const styles = stylex.create({
  root: {
    borderWidth: 0,
    margin: 0,
    minWidth: 0,
    padding: 0,
    borderRadius: primitives['--sanity-radius-2'],
    boxShadow: {
      'default': null,
      ':focus-within': `0 0 0 ${semantic['--sanity-focus-ring-width']} var(--card-focus-ring-color, ${semantic['--sanity-color-focus-ring']})`,
    },
    display: 'inline-flex',
    position: 'relative',
  },
  // The input stays in the document and the focus order, and the label of the button opens it
  input: {
    appearance: 'none',
    borderWidth: 0,
    height: 1,
    margin: 0,
    opacity: 0,
    overflow: 'clip',
    padding: 0,
    position: 'absolute',
    width: 1,
  },
})

export type FileInputButtonProps = ButtonProps & {
  'accept'?: string
  'capture'?: 'user' | 'environment'
  'multiple'?: boolean
  'onSelect'?: (files: File[]) => void
  'disabled'?: boolean
  /** Set on the element that holds the button and its file input. */
  'data-testid'?: string
}

export function FileInputButton(
  props: FileInputButtonProps &
    Omit<HTMLProps<HTMLButtonElement>, 'as' | 'ref' | 'type' | 'value' | 'onSelect'> &
    RefAttributes<HTMLInputElement>,
) {
  // `text` and `icon` stay in `rest` so the ButtonWithText | IconButton union
  // stays correlated when spread onto the button.
  const {
    'ref': forwardedRef,
    'id': idProp,
    accept,
    capture,
    multiple,
    onSelect,
    disabled,
    'data-testid': testId,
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
    <fieldset data-testid={testId} disabled={disabled} {...stylex.props(styles.root)}>
      <Button {...rest} as="label" htmlFor={id} disabled={disabled} />
      <input
        {...stylex.props(styles.input)}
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
    </fieldset>
  )
}
