import {type Ref, useCallback, useLayoutEffect, useRef} from 'react'
import {Switch, type SwitchProps} from 'ui5'

import {cx} from '../util/cx'
import * as styles from './visionField.module.css'

export interface VisionSwitchProps extends Omit<SwitchProps, 'ref'> {
  ref?: Ref<HTMLInputElement>
  /** Neither on nor off: the thumb rests in the middle, and assistive tech reads it as mixed */
  indeterminate?: boolean
}

function assignRef<T>(ref: Ref<T> | undefined, value: T | null) {
  if (typeof ref === 'function') ref(value)
  else if (ref) ref.current = value
}

/**
 * `ui5`'s `Switch`, which can also be unset. The `switch` role has no mixed state, so the input
 * keeps the `checkbox` role, whose indeterminate state assistive tech announces.
 */
export function VisionSwitch(props: VisionSwitchProps) {
  const {className, indeterminate = false, ref, ...rest} = props
  const input = useRef<HTMLInputElement | null>(null)
  const inputRef = useCallback(
    (element: HTMLInputElement | null) => {
      input.current = element
      assignRef(ref, element)
    },
    [ref],
  )

  useLayoutEffect(() => {
    if (input.current) input.current.indeterminate = indeterminate
  }, [indeterminate])

  return (
    <Switch {...rest} className={cx(styles.switch, className)} ref={inputRef} role="checkbox" />
  )
}
