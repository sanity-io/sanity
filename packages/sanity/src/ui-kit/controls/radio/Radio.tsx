import {clsx} from 'clsx'
import {type HTMLProps, useImperativeHandle, useRef} from 'react'

import {useCustomValidity} from '../internal/useCustomValidity'
import {radioInput, radioRoot} from './Radio.css'

/** @public */
export interface RadioOwnProps {
  /** Sets the constraint validation message: a non-empty value marks the radio invalid */
  customValidity?: string
}

/** @public */
export type RadioProps = RadioOwnProps & Omit<HTMLProps<HTMLInputElement>, 'as' | 'type'>

/**
 * A native radio button. The API of `@sanity/ui` v4 `Radio`: `onChange` receives the change event.
 * A read-only radio is disabled. All other props go to the `<input>`, `ref` is the input;
 * `className` and `style` go to the root.
 *
 * @public
 */
export function Radio(props: RadioProps) {
  const {
    className,
    customValidity,
    disabled,
    readOnly,
    ref: forwardedRef,
    style,
    ...restProps
  } = props
  const ref = useRef<HTMLInputElement>(null)
  useImperativeHandle(forwardedRef, () => ref.current as HTMLInputElement, [])
  useCustomValidity(ref, customValidity)

  return (
    <div data-ui="Radio" className={clsx(radioRoot, className)} style={style}>
      <input
        className={radioInput}
        data-error={customValidity ? '' : undefined}
        data-read-only={!disabled && readOnly ? '' : undefined}
        data-ui="Radio__input"
        {...restProps}
        disabled={disabled || readOnly}
        readOnly={readOnly}
        ref={ref}
        type="radio"
      />
      <span />
    </div>
  )
}
