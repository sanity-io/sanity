import {clsx} from 'clsx'
import {type HTMLProps, useImperativeHandle, useRef} from 'react'

import {shapeDefs} from '../../props'
import {type ControlTextWeight} from '../internal/ControlText'
import {textWeight} from '../internal/ControlText.css'
import {inputFontSize, inputGap, inputPadding} from '../internal/inputMetrics.css'
import {resolveControlProps} from '../internal/resolveControlProps'
import {
  fieldBox,
  fieldInput,
  fieldInputPaddingLeft,
  fieldInputPaddingRight,
  fieldPresentation,
  fieldResize,
  fieldRow,
} from '../internal/textField.css'
import {useCustomValidity} from '../internal/useCustomValidity'
import {type ControlRadius, type ControlScale} from '../types'

/** @public */
export interface TextAreaOwnProps {
  /** @beta */
  __unstable_disableFocusRing?: boolean
  border?: boolean
  /** Sets the constraint validation message: a non-empty value marks the textarea invalid */
  customValidity?: string
  fontSize?: ControlScale
  padding?: ControlScale
  radius?: ControlRadius
  /** How the user can resize the textarea; `none` unless set */
  resize?: 'none' | 'vertical' | 'horizontal' | 'both'
  weight?: ControlTextWeight
}

/** @public */
export type TextAreaProps = TextAreaOwnProps & Omit<HTMLProps<HTMLTextAreaElement>, 'as'>

/**
 * A multiline text input: a native `<textarea>`. The API of `@sanity/ui` v4 `TextArea`. All other
 * props go to the `<textarea>`, `ref` is the textarea.
 *
 * @public
 */
export function TextArea(props: TextAreaProps) {
  const {
    __unstable_disableFocusRing,
    border = true,
    customValidity,
    disabled = false,
    fontSize = 2,
    padding = 3,
    radius = 2,
    ref: forwardedRef,
    resize = 'none',
    weight,
    ...restProps
  } = props
  const ref = useRef<HTMLTextAreaElement>(null)
  useImperativeHandle(forwardedRef, () => ref.current as HTMLTextAreaElement, [])
  useCustomValidity(ref, customValidity)

  const metrics = resolveControlProps(
    {fontSize, padding, gap: 0},
    {fontSize: inputFontSize, padding: inputPadding, gap: inputGap},
  )
  const shape = resolveControlProps({radius}, shapeDefs)

  return (
    <span data-ui="TextArea" className={fieldRow}>
      <span className={fieldBox}>
        <textarea
          data-as="textarea"
          data-ui="TextArea__input"
          {...restProps}
          className={clsx(
            fieldInput,
            metrics.className,
            textWeight[weight ?? 'regular'],
            fieldInputPaddingLeft,
            fieldInputPaddingRight,
            fieldResize[resize],
            restProps.className,
          )}
          disabled={disabled}
          ref={ref}
        />
        <span
          data-ui="TextArea__presentation"
          data-border={border ? '' : undefined}
          data-no-focus-ring={__unstable_disableFocusRing ? '' : undefined}
          className={clsx(fieldPresentation, shape.className)}
        />
      </span>
    </span>
  )
}
