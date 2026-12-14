import {CheckmarkIcon} from '@sanity/icons/Checkmark'
import {RemoveIcon} from '@sanity/icons/Remove'
import {clsx} from 'clsx'
import {type HTMLProps, useEffect, useImperativeHandle, useRef} from 'react'

import {useCustomValidity} from '../internal/useCustomValidity'
import {checkboxInput, checkboxRoot} from './Checkbox.css'

/** @public */
export interface CheckboxOwnProps {
  indeterminate?: boolean
  /** Sets the constraint validation message: a non-empty value marks the checkbox invalid */
  customValidity?: string
}

/** @public */
export type CheckboxProps = CheckboxOwnProps & Omit<HTMLProps<HTMLInputElement>, 'as' | 'type'>

/**
 * A native checkbox. The API of `@sanity/ui` v4 `Checkbox`: `onChange` receives the change event,
 * read `event.currentTarget.checked`. A read-only checkbox is disabled. All other props go to the
 * `<input>`, `ref` is the input; `className` and `style` go to the root.
 *
 * @public
 */
export function Checkbox(props: CheckboxProps) {
  const {
    checked,
    className,
    customValidity,
    disabled,
    indeterminate,
    readOnly,
    ref: forwardedRef,
    style,
    ...restProps
  } = props
  const ref = useRef<HTMLInputElement>(null)
  useImperativeHandle(forwardedRef, () => ref.current as HTMLInputElement, [])
  useCustomValidity(ref, customValidity)

  useEffect(() => {
    if (ref.current) ref.current.indeterminate = indeterminate || false
  }, [indeterminate])

  return (
    <div data-ui="Checkbox" className={clsx(checkboxRoot, className)} style={style}>
      <input
        className={checkboxInput}
        data-error={customValidity ? '' : undefined}
        data-indeterminate={indeterminate ? '' : undefined}
        data-read-only={!disabled && readOnly ? '' : undefined}
        data-ui="Checkbox__input"
        {...restProps}
        checked={checked}
        disabled={disabled || readOnly}
        readOnly={readOnly}
        ref={ref}
        type="checkbox"
      />
      <span>
        <CheckmarkIcon />
        <RemoveIcon />
      </span>
    </div>
  )
}
