import {clsx} from 'clsx'
import {type HTMLProps, useEffect, useImperativeHandle, useRef} from 'react'

import {switchInput, switchRepresentation, switchRoot, switchThumb, switchTrack} from './Switch.css'

/** @public */
export interface SwitchOwnProps {
  indeterminate?: boolean
}

/** @public */
export type SwitchProps = SwitchOwnProps & Omit<HTMLProps<HTMLInputElement>, 'as' | 'type'>

/**
 * A switch: a native checkbox drawn as a track and thumb. The API of `@sanity/ui` v4 `Switch`:
 * `onChange` receives the change event, read `event.currentTarget.checked`. An indeterminate
 * switch is not checked and has its thumb in the middle. A read-only switch is disabled. All other
 * props go to the `<input>`, `ref` is the input; `className` and `style` go to the root.
 *
 * @public
 */
export function Switch(props: SwitchProps) {
  const {
    checked,
    className,
    disabled,
    indeterminate,
    readOnly,
    ref: forwardedRef,
    style,
    ...restProps
  } = props
  const ref = useRef<HTMLInputElement>(null)
  useImperativeHandle(forwardedRef, () => ref.current as HTMLInputElement, [])

  useEffect(() => {
    if (ref.current) ref.current.indeterminate = indeterminate || false
  }, [indeterminate])

  return (
    <span data-ui="Switch" className={clsx(switchRoot, className)} style={style}>
      <input
        className={switchInput}
        data-indeterminate={indeterminate ? '' : undefined}
        data-read-only={!disabled && readOnly ? '' : undefined}
        {...restProps}
        checked={indeterminate === true ? false : checked}
        disabled={disabled || readOnly}
        ref={ref}
        type="checkbox"
      />
      <span
        aria-hidden
        className={switchRepresentation}
        data-name="representation"
        data-ui="Switch__representation"
      >
        <span className={switchTrack} data-ui="Switch__track" />
        <span className={switchThumb} data-ui="Switch__thumb" />
      </span>
    </span>
  )
}
