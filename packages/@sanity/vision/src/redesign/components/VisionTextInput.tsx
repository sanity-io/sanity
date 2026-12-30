import {
  type ComponentType,
  type ReactNode,
  type Ref,
  useCallback,
  useLayoutEffect,
  useRef,
} from 'react'
import {Icon, TextInput, type TextInputProps} from 'ui5'

import {cx} from '../util/cx'
import * as styles from './visionField.module.css'

export interface VisionTextInputProps extends Omit<TextInputProps, 'hasError' | 'ref'> {
  ref?: Ref<HTMLInputElement>
  /** Drawn at the start of the field, before the text */
  icon?: ComponentType
  /** Joined to the end of the field, like the calendar button of a date and time param */
  suffix?: ReactNode
  /**
   * Why the value is invalid. The field draws its error state and reports the message to the
   * browser's constraint validation, as `validationMessage`.
   */
  customValidity?: string
  /** As tall as Studio's form fields, rather than `ui5`'s compact one */
  spacious?: boolean
}

function assignRef<T>(ref: Ref<T> | undefined, value: T | null) {
  if (typeof ref === 'function') ref(value)
  else if (ref) ref.current = value
}

/**
 * `ui5`'s `TextInput`, with what Vision's fields add to it: an icon at the start, a button joined
 * to the end and a validation message.
 */
export function VisionTextInput(props: VisionTextInputProps) {
  const {className, customValidity, icon, ref, spacious, suffix, ...rest} = props
  const input = useRef<HTMLInputElement | null>(null)
  const inputRef = useCallback(
    (element: HTMLInputElement | null) => {
      input.current = element
      assignRef(ref, element)
    },
    [ref],
  )

  useLayoutEffect(() => {
    input.current?.setCustomValidity(customValidity ?? '')
  }, [customValidity])

  return (
    <div
      className={cx(styles.field, className)}
      data-icon={icon ? '' : undefined}
      data-spacious={spacious ? '' : undefined}
      data-suffix={suffix ? '' : undefined}
    >
      {icon && <Icon className={styles.icon} icon={icon} size={0} />}
      <TextInput {...rest} hasError={Boolean(customValidity)} ref={inputRef} />
      {suffix && <div className={styles.suffix}>{suffix}</div>}
    </div>
  )
}
